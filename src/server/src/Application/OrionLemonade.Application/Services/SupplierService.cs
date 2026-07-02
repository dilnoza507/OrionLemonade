using Microsoft.EntityFrameworkCore;
using OrionLemonade.Application.DTOs;
using OrionLemonade.Application.Interfaces;
using OrionLemonade.Domain.Entities;
using OrionLemonade.Domain.Enums;

namespace OrionLemonade.Application.Services;

public class SupplierService : ISupplierService
{
    private readonly DbContext _dbContext;

    public SupplierService(DbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<SupplierDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await _dbContext.Set<Supplier>()
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

        return entity is null ? null : MapToDto(entity);
    }

    public async Task<IEnumerable<SupplierDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var entities = await _dbContext.Set<Supplier>()
            .OrderBy(e => e.Name)
            .ToListAsync(cancellationToken);

        var rate = await GetExchangeRateAsync(cancellationToken);
        var balances = await ComputeBalancesAsync(entities.Select(e => e.Id).ToList(), rate, cancellationToken);

        return entities.Select(e => {
            var dto = MapToDto(e);
            dto.BalanceTjs = balances.GetValueOrDefault(e.Id, 0);
            return dto;
        });
    }

    public async Task<IEnumerable<SupplierDto>> GetActiveAsync(CancellationToken cancellationToken = default)
    {
        var entities = await _dbContext.Set<Supplier>()
            .Where(e => e.Status == SupplierStatus.Active)
            .OrderBy(e => e.Name)
            .ToListAsync(cancellationToken);

        var rate = await GetExchangeRateAsync(cancellationToken);
        var balances = await ComputeBalancesAsync(entities.Select(e => e.Id).ToList(), rate, cancellationToken);

        return entities.Select(e => {
            var dto = MapToDto(e);
            dto.BalanceTjs = balances.GetValueOrDefault(e.Id, 0);
            return dto;
        });
    }

    public async Task<SupplierDetailDto?> GetDetailAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await _dbContext.Set<Supplier>().FindAsync([id], cancellationToken);
        if (entity is null) return null;

        var rate = await GetExchangeRateAsync(cancellationToken);

        var receipts = await _dbContext.Set<IngredientReceipt>()
            .Include(r => r.Ingredient)
            .Where(r => r.SupplierId == id)
            .OrderByDescending(r => r.ReceiptDate)
            .ToListAsync(cancellationToken);

        var payments = await _dbContext.Set<SupplierPayment>()
            .Where(p => p.SupplierId == id)
            .OrderByDescending(p => p.PaymentDate)
            .ToListAsync(cancellationToken);

        decimal ToTjs(decimal amount, string currency) => currency == "Usd" ? amount * rate : amount;

        var receiptDtos = receipts.Select(r => new SupplierReceiptDto
        {
            Id = r.Id,
            ReceiptDate = r.ReceiptDate,
            IngredientName = r.Ingredient?.Name ?? "—",
            Quantity = r.Quantity,
            Unit = r.Unit.ToString(),
            UnitPrice = r.UnitPrice,
            TotalPrice = r.TotalPrice,
            Currency = r.Currency.ToString(),
            TotalTjs = ToTjs(r.TotalPrice, r.Currency.ToString()),
            DocumentNumber = r.DocumentNumber,
            Notes = r.Notes
        }).ToList();

        var paymentDtos = payments.Select(p => new SupplierPaymentDto
        {
            Id = p.Id,
            PaymentDate = p.PaymentDate,
            Amount = p.Amount,
            Currency = p.Currency.ToString(),
            AmountTjs = ToTjs(p.Amount, p.Currency.ToString()),
            Notes = p.Notes,
            CreatedAt = p.CreatedAt
        }).ToList();

        var totalReceiptsTjs = receiptDtos.Sum(r => r.TotalTjs);
        var totalPaymentsTjs = paymentDtos.Sum(p => p.AmountTjs);

        var dto = MapToDto(entity);
        dto.BalanceTjs = totalReceiptsTjs - totalPaymentsTjs;

        return new SupplierDetailDto
        {
            Id = dto.Id,
            Name = dto.Name,
            ContactPerson = dto.ContactPerson,
            Phone = dto.Phone,
            Email = dto.Email,
            Address = dto.Address,
            Notes = dto.Notes,
            Status = dto.Status,
            BalanceTjs = dto.BalanceTjs,
            CreatedAt = dto.CreatedAt,
            UpdatedAt = dto.UpdatedAt,
            Receipts = receiptDtos,
            Payments = paymentDtos,
            TotalReceiptsTjs = totalReceiptsTjs,
            TotalPaymentsTjs = totalPaymentsTjs,
            ExchangeRate = rate
        };
    }

    public async Task<SupplierPaymentDto> AddPaymentAsync(int supplierId, CreateSupplierPaymentDto dto, int userId, CancellationToken cancellationToken = default)
    {
        var payment = new SupplierPayment
        {
            SupplierId = supplierId,
            PaymentDate = DateTime.SpecifyKind(dto.PaymentDate, DateTimeKind.Utc),
            Amount = dto.Amount,
            Currency = dto.Currency,
            Notes = dto.Notes,
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Set<SupplierPayment>().Add(payment);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var rate = await GetExchangeRateAsync(cancellationToken);
        decimal amountTjs = dto.Currency == Domain.Enums.Currency.Usd ? dto.Amount * rate : dto.Amount;

        return new SupplierPaymentDto
        {
            Id = payment.Id,
            PaymentDate = payment.PaymentDate,
            Amount = payment.Amount,
            Currency = payment.Currency.ToString(),
            AmountTjs = amountTjs,
            Notes = payment.Notes,
            CreatedAt = payment.CreatedAt
        };
    }

    public async Task<bool> DeletePaymentAsync(int paymentId, CancellationToken cancellationToken = default)
    {
        var payment = await _dbContext.Set<SupplierPayment>().FindAsync([paymentId], cancellationToken);
        if (payment is null) return false;

        _dbContext.Set<SupplierPayment>().Remove(payment);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<SupplierDto> CreateAsync(CreateSupplierDto dto, CancellationToken cancellationToken = default)
    {
        var entity = new Supplier
        {
            Name = dto.Name,
            ContactPerson = dto.ContactPerson,
            Phone = dto.Phone,
            Email = dto.Email,
            Address = dto.Address,
            Notes = dto.Notes,
            Status = SupplierStatus.Active,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Set<Supplier>().Add(entity);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToDto(entity);
    }

    public async Task<SupplierDto?> UpdateAsync(int id, UpdateSupplierDto dto, CancellationToken cancellationToken = default)
    {
        var entity = await _dbContext.Set<Supplier>().FindAsync([id], cancellationToken);
        if (entity is null) return null;

        entity.Name = dto.Name;
        entity.ContactPerson = dto.ContactPerson;
        entity.Phone = dto.Phone;
        entity.Email = dto.Email;
        entity.Address = dto.Address;
        entity.Notes = dto.Notes;
        entity.Status = dto.Status;
        entity.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return MapToDto(entity);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var entity = await _dbContext.Set<Supplier>().FindAsync([id], cancellationToken);
        if (entity is null) return false;

        _dbContext.Set<Supplier>().Remove(entity);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return true;
    }

    private async Task<decimal> GetExchangeRateAsync(CancellationToken cancellationToken)
    {
        var rate = await _dbContext.Set<ExchangeRate>()
            .OrderByDescending(r => r.RateDate)
            .FirstOrDefaultAsync(cancellationToken);
        return rate?.Rate ?? 10.9m;
    }

    private async Task<Dictionary<int, decimal>> ComputeBalancesAsync(List<int> supplierIds, decimal rate, CancellationToken cancellationToken)
    {
        var receipts = await _dbContext.Set<IngredientReceipt>()
            .Where(r => r.SupplierId != null && supplierIds.Contains(r.SupplierId!.Value))
            .ToListAsync(cancellationToken);

        var payments = await _dbContext.Set<SupplierPayment>()
            .Where(p => supplierIds.Contains(p.SupplierId))
            .ToListAsync(cancellationToken);

        decimal ToTjs(decimal amount, Domain.Enums.Currency currency) =>
            currency == Domain.Enums.Currency.Usd ? amount * rate : amount;

        var receiptsBySupplier = receipts
            .Where(r => r.SupplierId.HasValue)
            .GroupBy(r => r.SupplierId!.Value)
            .ToDictionary(g => g.Key, g => g.Sum(r => ToTjs(r.TotalPrice, r.Currency)));

        var paymentsBySupplier = payments
            .GroupBy(p => p.SupplierId)
            .ToDictionary(g => g.Key, g => g.Sum(p => ToTjs(p.Amount, p.Currency)));

        return supplierIds.ToDictionary(
            id => id,
            id => receiptsBySupplier.GetValueOrDefault(id, 0) - paymentsBySupplier.GetValueOrDefault(id, 0)
        );
    }

    private static SupplierDto MapToDto(Supplier entity)
    {
        return new SupplierDto
        {
            Id = entity.Id,
            Name = entity.Name,
            ContactPerson = entity.ContactPerson,
            Phone = entity.Phone,
            Email = entity.Email,
            Address = entity.Address,
            Notes = entity.Notes,
            Status = entity.Status,
            CreatedAt = entity.CreatedAt,
            UpdatedAt = entity.UpdatedAt
        };
    }
}
