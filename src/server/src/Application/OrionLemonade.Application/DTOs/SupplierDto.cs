using OrionLemonade.Domain.Enums;

namespace OrionLemonade.Application.DTOs;

public class SupplierDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? Notes { get; set; }
    public SupplierStatus Status { get; set; }
    public decimal BalanceTjs { get; set; }   // total receipts (TJS) - total payments (TJS)
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class SupplierDetailDto : SupplierDto
{
    public List<SupplierReceiptDto> Receipts { get; set; } = new();
    public List<SupplierPaymentDto> Payments { get; set; } = new();
    public decimal TotalReceiptsTjs { get; set; }
    public decimal TotalPaymentsTjs { get; set; }
    public decimal ExchangeRate { get; set; }
}

public class SupplierReceiptDto
{
    public int Id { get; set; }
    public DateTime ReceiptDate { get; set; }
    public string IngredientName { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public string Unit { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
    public string Currency { get; set; } = string.Empty;
    public decimal TotalTjs { get; set; }   // converted to TJS
    public string? DocumentNumber { get; set; }
    public string? Notes { get; set; }
}

public class SupplierPaymentDto
{
    public int Id { get; set; }
    public DateTime PaymentDate { get; set; }
    public decimal Amount { get; set; }
    public string Currency { get; set; } = string.Empty;
    public decimal AmountTjs { get; set; }  // converted to TJS
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateSupplierPaymentDto
{
    public DateTime PaymentDate { get; set; }
    public decimal Amount { get; set; }
    public Currency Currency { get; set; } = Currency.Usd;
    public string? Notes { get; set; }
}

public class CreateSupplierDto
{
    public string Name { get; set; } = string.Empty;
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? Notes { get; set; }
}

public class UpdateSupplierDto
{
    public string Name { get; set; } = string.Empty;
    public string? ContactPerson { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? Address { get; set; }
    public string? Notes { get; set; }
    public SupplierStatus Status { get; set; }
}
