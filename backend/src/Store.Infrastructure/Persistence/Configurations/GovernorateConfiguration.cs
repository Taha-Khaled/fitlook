using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Store.Domain.Entities;

namespace Store.Infrastructure.Persistence.Configurations;

/// <summary>The 27 governorates of Egypt, created by the migration with a 50 EGP fee each (the admin edits them).</summary>
public class GovernorateConfiguration : IEntityTypeConfiguration<Governorate>
{
    public const decimal DefaultShippingFee = 50m;

    private static readonly (string En, string Ar)[] Names =
    [
        ("Cairo", "القاهرة"),
        ("Giza", "الجيزة"),
        ("Alexandria", "الإسكندرية"),
        ("Qalyubia", "القليوبية"),
        ("Dakahlia", "الدقهلية"),
        ("Sharqia", "الشرقية"),
        ("Gharbia", "الغربية"),
        ("Monufia", "المنوفية"),
        ("Beheira", "البحيرة"),
        ("Kafr El Sheikh", "كفر الشيخ"),
        ("Damietta", "دمياط"),
        ("Port Said", "بورسعيد"),
        ("Ismailia", "الإسماعيلية"),
        ("Suez", "السويس"),
        ("Faiyum", "الفيوم"),
        ("Beni Suef", "بني سويف"),
        ("Minya", "المنيا"),
        ("Asyut", "أسيوط"),
        ("Sohag", "سوهاج"),
        ("Qena", "قنا"),
        ("Luxor", "الأقصر"),
        ("Aswan", "أسوان"),
        ("Red Sea", "البحر الأحمر"),
        ("New Valley", "الوادي الجديد"),
        ("Matrouh", "مطروح"),
        ("North Sinai", "شمال سيناء"),
        ("South Sinai", "جنوب سيناء")
    ];

    public static int Count => Names.Length;

    public void Configure(EntityTypeBuilder<Governorate> builder)
    {
        builder.ToTable("Governorates", t => t.HasCheckConstraint("CK_Governorates_ShippingFee", "[ShippingFee] >= 0"));
        builder.HasKey(g => g.Id);
        builder.Property(g => g.Id).ValueGeneratedNever();
        builder.Property(g => g.NameEn).HasMaxLength(50);
        builder.Property(g => g.NameAr).HasMaxLength(50);
        builder.Property(g => g.ShippingFee).HasPrecision(18, 2);
        builder.HasIndex(g => g.NameEn).IsUnique();

        builder.HasData(Names.Select((name, index) => new Governorate(index + 1, name.En, name.Ar, DefaultShippingFee)));
    }
}
