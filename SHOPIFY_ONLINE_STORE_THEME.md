# Luniva Shopify Online Store theme

This is a native Shopify Online Store 2.0 theme based on the Luniva React storefront. It contains:

- Japanese storefront design, with a homepage made of editable sections (hero, trust bar, featured collection, brand promises, customer reviews)
- Collection pages with Shopify filters, sorting and pagination
- Product pages with a variant selector (price, image and URL update when the variant changes), quantity, express checkout buttons, related products and structured data
- A cart with discount lines and automatic quantity updates, which hands off to Shopify checkout
- Search, a blog and its articles, FAQ, contact form, order tracking help, store policies, a 404 page, a password (coming soon) page and a gift card page
- Customer accounts: login, registration, password recovery, order history and order detail. The address book uses Japanese field order and a prefecture (都道府県) picker.

The theme source is in `shopify-theme/`. `Luniva-Shopify-Theme.zip` is that folder packaged for upload.

## Upload the theme

1. Open **Shopify Admin → Online Store → Themes**.
2. Under **Theme library**, choose **Add theme → Upload zip file** and pick `Luniva-Shopify-Theme.zip`.
3. The theme is added unpublished. It doesn't replace your live theme until you click **Publish**.

## Set up your Shopify content

1. **Products.** Import `frontend/shopify-products.csv` from **Products → Import**. For each product, review the title, description, images, price, compare-at price, variants, shipping weight, inventory and availability before publishing it to the Online Store sales channel. The React app's stock numbers were demo values and were deliberately not copied.
2. **Pages.** Create Shopify pages with these handles, and choose the matching template in each page's **Theme template** box:
   - `faq` → `page.faq`
   - `contact` → `page.contact`
   - `track-order` → `page.track-order`
3. **Navigation.** Under **Online Store → Navigation**, build the **Main menu** (for example ホーム, 全商品, よくある質問, お問い合わせ). The header falls back to those links if the menu is empty.
4. **Policies.** Fill in shipping, refund, privacy and terms under **Settings → Policies**. The footer links to them automatically. Japanese stores should also publish a 特定商取引法に基づく表記 page (Settings → Policies → Legal notice, or a page linked from the menu).
5. **Theme editor** (**Customize**):
   - Header: upload a logo if you want to replace the bundled one.
   - Homepage → Featured collection: choose a collection. Until you do, the section shows a notice instead of products.
   - Theme settings → Brand: set a favicon and a default social sharing image.
   - Theme settings → Customer support: check the support email and hours, which are used in the footer, contact page and tracking page.
6. **Review the marketing copy before launch.** The homepage reviews (美咲さん, 由香さん and the others), the "100,000人以上のお客様" trust badge and the "60日間返金保証" / "送料無料" promises came from the React site. Replace or remove any that don't match real customers and your real policies. Under Japan's 景品表示法 (including the 2023 stealth-marketing rules), invented testimonials and unverified claims are prohibited. The same promises also appear in the announcement bar, the collection subtitle and the product assurances, and all of them are editable in the theme editor.
7. **Store settings.** In Shopify Admin, configure the Japan market, payment providers, shipping rates, taxes (tax-inclusive pricing), customer accounts and order fulfilment.
8. **Test before publishing.** Preview on mobile and desktop and check:
   - product variants
   - the cart's quantity changes and removal
   - filters and sorting
   - search
   - the contact and newsletter forms
   - account registration and addresses
   - a full test checkout (use Shopify's Bogus Gateway or test mode)

## Rebuilding the zip after edits

Shopify needs the theme folders (`assets/`, `config/`, `layout/`…) at the root of the zip, with forward-slash paths. From the repository root, in PowerShell:

```powershell
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$src = (Resolve-Path shopify-theme).Path; $zipPath = "$PWD\Luniva-Shopify-Theme.zip"
Remove-Item $zipPath -ErrorAction SilentlyContinue
$zip = [IO.Compression.ZipFile]::Open($zipPath, 'Create')
Get-ChildItem $src -Recurse -File | ForEach-Object { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $_.FullName.Substring($src.Length + 1).Replace('\', '/')) | Out-Null }
$zip.Dispose()
```

Don't use `Compress-Archive` on Windows PowerShell 5.1. It writes backslash paths, which Shopify can reject. Alternatively, with the [Shopify CLI](https://shopify.dev/docs/storefronts/themes/tools/cli) you can run `shopify theme push --unpublished` from `shopify-theme/`, and `shopify theme check` to lint it.

## What's still managed in Shopify Admin

The theme supplies page layouts and design. Products, collections, menus, policy text, inventory, payment methods, shipping, markets, taxes, customer accounts and checkout settings are store data and settings, and must be configured in your store.

The original React app and its Vercel deployment are separate from this theme. When the theme is ready to replace the React site, connect your domain under **Settings → Domains** and set it as the primary domain.
