namespace Store.Domain.Entities;

/// <summary>An Egyptian governorate the store ships to, with its own shipping fee (set by the admin).</summary>
public class Governorate
{
    public const decimal MaxShippingFee = 10_000m;

    public Governorate(int id, string nameEn, string nameAr, decimal shippingFee)
    {
        Id = id;
        NameEn = nameEn;
        NameAr = nameAr;
        SetShippingFee(shippingFee);
    }

    public int Id { get; private set; }
    public string NameEn { get; private set; }
    public string NameAr { get; private set; }
    public decimal ShippingFee { get; private set; }

    public void SetShippingFee(decimal shippingFee)
    {
        if (shippingFee is < 0 or > MaxShippingFee)
        {
            throw new DomainException($"The shipping fee must be between 0 and {MaxShippingFee}.");
        }

        ShippingFee = shippingFee;
    }
}
