using OrionLemonade.Domain.Common;
using OrionLemonade.Domain.Enums;

namespace OrionLemonade.Domain.Entities;

public class SupplierPayment : BaseEntity
{
    public int SupplierId { get; set; }
    public Supplier? Supplier { get; set; }

    public DateTime PaymentDate { get; set; }
    public decimal Amount { get; set; }
    public Currency Currency { get; set; } = Currency.Usd;
    public string? Notes { get; set; }

    public int? CreatedByUserId { get; set; }
    public User? CreatedByUser { get; set; }
}
