using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Store.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddGovernoratesAndProductDelete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_OrderItems_OrderId_ProductVariantId",
                table: "OrderItems");

            migrationBuilder.AlterColumn<int>(
                name: "ProductVariantId",
                table: "OrderItems",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.CreateTable(
                name: "Governorates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false),
                    NameEn = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    NameAr = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ShippingFee = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Governorates", x => x.Id);
                    table.CheckConstraint("CK_Governorates_ShippingFee", "[ShippingFee] >= 0");
                });

            migrationBuilder.InsertData(
                table: "Governorates",
                columns: new[] { "Id", "NameAr", "NameEn", "ShippingFee" },
                values: new object[,]
                {
                    { 1, "القاهرة", "Cairo", 50m },
                    { 2, "الجيزة", "Giza", 50m },
                    { 3, "الإسكندرية", "Alexandria", 50m },
                    { 4, "القليوبية", "Qalyubia", 50m },
                    { 5, "الدقهلية", "Dakahlia", 50m },
                    { 6, "الشرقية", "Sharqia", 50m },
                    { 7, "الغربية", "Gharbia", 50m },
                    { 8, "المنوفية", "Monufia", 50m },
                    { 9, "البحيرة", "Beheira", 50m },
                    { 10, "كفر الشيخ", "Kafr El Sheikh", 50m },
                    { 11, "دمياط", "Damietta", 50m },
                    { 12, "بورسعيد", "Port Said", 50m },
                    { 13, "الإسماعيلية", "Ismailia", 50m },
                    { 14, "السويس", "Suez", 50m },
                    { 15, "الفيوم", "Faiyum", 50m },
                    { 16, "بني سويف", "Beni Suef", 50m },
                    { 17, "المنيا", "Minya", 50m },
                    { 18, "أسيوط", "Asyut", 50m },
                    { 19, "سوهاج", "Sohag", 50m },
                    { 20, "قنا", "Qena", 50m },
                    { 21, "الأقصر", "Luxor", 50m },
                    { 22, "أسوان", "Aswan", 50m },
                    { 23, "البحر الأحمر", "Red Sea", 50m },
                    { 24, "الوادي الجديد", "New Valley", 50m },
                    { 25, "مطروح", "Matrouh", 50m },
                    { 26, "شمال سيناء", "North Sinai", 50m },
                    { 27, "جنوب سيناء", "South Sinai", 50m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_OrderId_ProductVariantId",
                table: "OrderItems",
                columns: new[] { "OrderId", "ProductVariantId" },
                unique: true,
                filter: "[ProductVariantId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Governorates_NameEn",
                table: "Governorates",
                column: "NameEn",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Governorates");

            migrationBuilder.DropIndex(
                name: "IX_OrderItems_OrderId_ProductVariantId",
                table: "OrderItems");

            migrationBuilder.AlterColumn<int>(
                name: "ProductVariantId",
                table: "OrderItems",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_OrderId_ProductVariantId",
                table: "OrderItems",
                columns: new[] { "OrderId", "ProductVariantId" },
                unique: true);
        }
    }
}
