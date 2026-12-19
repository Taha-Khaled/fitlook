using Shouldly;
using Store.Domain;
using Store.Domain.Entities;

namespace Store.Domain.Tests.Entities;

public class GovernorateTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(75.5)]
    [InlineData(10_000)]
    public void SetShippingFee_InRange_IsKept(decimal fee)
    {
        var governorate = new Governorate(1, "Cairo", "القاهرة", 50m);

        governorate.SetShippingFee(fee);

        governorate.ShippingFee.ShouldBe(fee);
    }

    [Theory]
    [InlineData(-0.01)]
    [InlineData(10_000.01)]
    public void SetShippingFee_OutOfRange_Throws(decimal fee) =>
        Should.Throw<DomainException>(() => new Governorate(1, "Cairo", "القاهرة", fee));
}
