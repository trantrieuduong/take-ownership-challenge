import { test, expect } from "@playwright/test";

test.describe("Place an order end-to-end", () => {
  test("customer can add to cart, checkout and see confirmation", async ({ page }) => {
    // Đến trang chủ
    await page.goto("/");
    await page.waitForSelector("[data-testid='product-grid']");

    // Chọn sản phẩm đầu tiên còn hàng (không có "Sold out" badge)
    const cards = page.locator("[data-testid='product-card']");
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    // Tìm sản phẩm còn hàng
    let productCard = null;
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      const soldOut = await card.locator("text=Sold out").count();
      if (soldOut === 0) {
        productCard = card;
        break;
      }
    }
    expect(productCard).not.toBeNull();

    // Nhấp vào sản phẩm
    await productCard!.click();
    await page.waitForURL(/\/products\//);

    // Thêm vào giỏ
    await page.click("[data-testid='add-to-cart']");
    await page.waitForSelector("[data-testid='cart-count']");

    // Kiểm tra số lượng giỏ hàng = 1
    const cartCount = await page.textContent("[data-testid='cart-count']");
    expect(Number(cartCount)).toBeGreaterThanOrEqual(1);

    // Vào giỏ hàng
    await page.click("[data-testid='cart-button']");
    await page.waitForURL(/\/cart/);
    await expect(page.locator("[data-testid='cart-item']")).toHaveCount(1);

    // Tiến hành đặt hàng
    await page.click("[data-testid='checkout-button']");
    await page.waitForURL(/\/checkout/);

    // Điền form
    await page.fill("[data-testid='checkout-name']", "Nguyen Van Test");
    await page.fill("[data-testid='checkout-phone']", "0901234567");
    await page.fill("[data-testid='checkout-email']", "test@example.com");
    await page.fill("[data-testid='checkout-address']", "123 Nguyen Hue, Ho Chi Minh City");

    // Đặt hàng
    await page.click("[data-testid='place-order-button']");
    await page.waitForURL(/\/confirmation\//);

    // Kiểm tra mã đơn hàng
    const orderCode = await page.textContent("[data-testid='order-code']");
    expect(orderCode).toMatch(/^ORD-/);
  });

  test("checkout requires all fields", async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector("[data-testid='product-grid']");

    // Thêm sản phẩm vào giỏ
    const cards = page.locator("[data-testid='product-card']");
    for (let i = 0; i < await cards.count(); i++) {
      const card = cards.nth(i);
      const soldOut = await card.locator("text=Sold out").count();
      if (soldOut === 0) {
        await card.click();
        break;
      }
    }
    await page.waitForURL(/\/products\//);
    await page.click("[data-testid='add-to-cart']");
    await page.click("[data-testid='cart-button']");
    await page.click("[data-testid='checkout-button']");

    // Submit form rỗng
    await page.click("[data-testid='place-order-button']");

    // Phải có lỗi, không chuyển trang
    expect(page.url()).toMatch(/\/checkout/);
  });
});
