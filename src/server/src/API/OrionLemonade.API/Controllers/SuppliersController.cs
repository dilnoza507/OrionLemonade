using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrionLemonade.API.Authorization;
using OrionLemonade.Application.DTOs;
using OrionLemonade.Application.Interfaces;
using System.Security.Claims;

namespace OrionLemonade.API.Controllers;

[Authorize(Roles = Roles.SettingsSuppliers)]
[ApiController]
[Route("api/[controller]")]
public class SuppliersController : ControllerBase
{
    private readonly ISupplierService _supplierService;

    public SuppliersController(ISupplierService supplierService)
    {
        _supplierService = supplierService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SupplierDto>>> GetAll(CancellationToken cancellationToken)
    {
        var suppliers = await _supplierService.GetAllAsync(cancellationToken);
        return Ok(suppliers);
    }

    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<SupplierDto>>> GetActive(CancellationToken cancellationToken)
    {
        var suppliers = await _supplierService.GetActiveAsync(cancellationToken);
        return Ok(suppliers);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SupplierDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var supplier = await _supplierService.GetByIdAsync(id, cancellationToken);
        if (supplier is null) return NotFound();
        return Ok(supplier);
    }

    [HttpGet("{id}/detail")]
    public async Task<ActionResult<SupplierDetailDto>> GetDetail(int id, CancellationToken cancellationToken)
    {
        var detail = await _supplierService.GetDetailAsync(id, cancellationToken);
        if (detail is null) return NotFound();
        return Ok(detail);
    }

    [HttpPost]
    public async Task<ActionResult<SupplierDto>> Create(CreateSupplierDto dto, CancellationToken cancellationToken)
    {
        var supplier = await _supplierService.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = supplier.Id }, supplier);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<SupplierDto>> Update(int id, UpdateSupplierDto dto, CancellationToken cancellationToken)
    {
        var supplier = await _supplierService.UpdateAsync(id, dto, cancellationToken);
        if (supplier is null) return NotFound();
        return Ok(supplier);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var deleted = await _supplierService.DeleteAsync(id, cancellationToken);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpPost("{id}/payments")]
    public async Task<ActionResult<SupplierPaymentDto>> AddPayment(int id, CreateSupplierPaymentDto dto, CancellationToken cancellationToken)
    {
        var userId = int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var uid) ? uid : 0;
        var payment = await _supplierService.AddPaymentAsync(id, dto, userId, cancellationToken);
        return Ok(payment);
    }

    [HttpDelete("payments/{paymentId}")]
    public async Task<IActionResult> DeletePayment(int paymentId, CancellationToken cancellationToken)
    {
        var deleted = await _supplierService.DeletePaymentAsync(paymentId, cancellationToken);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
