# Local font provisioning

## Local development

For the approved local design, extract the following entries unchanged into
the Git-ignored `src/assets/fonts/local/` before starting Next.js. Keep each
original filename directly in that folder. No system font installation or
format conversion is needed.

| Original file | CSS variable | Source and weight |
| --- | --- | --- |
| `CabinetGrotesk-Variable.woff2` | `--font-cabinet-grotesk` | `CabinetGrotesk_Complete.zip` → `CabinetGrotesk_Complete/Fonts/WEB/fonts/`, upright 400/500/600/700 |
| `Thunder-BoldLC.woff2` and `Thunder-ExtraBoldLC.woff2` | `--font-thunder` | `THUNDER.zip` → `THUNDER/Fonts/Web-TT/`, upright 700 and 800 |
| `OffBit-Regular.ttf` | `--font-offbit` | Root of `offbit.zip`, Regular 400 |

Keep purchase or permission records private. Do not commit the files, publish
build archives, or include binaries in screenshot bundles. Never convert,
subset, edit or relabel another face. If the licensed delivery has different
filenames or formats, verify the product and update the static source paths,
build aliases and tests together. Keep deployment access within the license.

## Cabinet Grotesk

The application builds and runs without any proprietary font file. To use
Cabinet Grotesk, obtain the official [Fontshare archive](https://www.fontshare.com/fonts/cabinet-grotesk)
directly under your own license. The supplied archive's ITF Free Font License
v2.0 (§§1–2) permits commercial use and self-hosting on the licensee's own
site, but restricts redistribution of the font software. Do not add the
archive or fonts to Git, a review bundle, or a shared download. External
collaborators should obtain their own copy.

From the repository root, extract only this unchanged archive entry:

```powershell
$archive = 'C:/path/to/CabinetGrotesk_Complete.zip'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    $entry = $zip.GetEntry('CabinetGrotesk_Complete/Fonts/WEB/fonts/CabinetGrotesk-Variable.woff2')
    if ($null -eq $entry) { throw 'The expected official WOFF2 is missing.' }
    $directory = Join-Path (Get-Location).Path 'src/assets/fonts/local'
    New-Item -ItemType Directory -Path $directory -Force | Out-Null
    $destination = Join-Path $directory 'CabinetGrotesk-Variable.woff2'
    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $destination, $false)
} finally {
    $zip.Dispose()
}
```

## Production release considerations

The local build includes the original fonts in `.next/static/media`. Keep it
private. Before public distribution, confirm the following rights and provision
the approved files in the private build workspace. Local activation does not
verify release rights.

The refined Figma layers identify [Rajesh Rajput's Thunder](https://rajputrajesh-448.gumroad.com/l/thundertypeface9)
Bold LC. The matching 800 is ExtraBold LC. `THUNDER/License/License.pdf`
permits personal and commercial projects, reserves other rights and restricts
modification. The bundled CSS and WOFF2 specimens indicate intended web use.
Obtain written confirmation covering public, commercial self-hosting and
delivery of these two files to visitors before public release.

Obtain [Power Type OffBit Regular](https://checkout.power-type.com/products/offbit)
with a commercial license covering the project's domain, usage and seats.
The [license table](https://power-type.com/font-license) §§2.3–6.3 limits
trial hosting to testing. Standard covers one domain and 25,000 pageviews,
Extra one and 100,000, Extended five and 500,000, Super ten and unlimited
pageviews. Confirm the counting period and scope on the order. For use beyond
the terms, see [EULA §7](https://power-type.com/eula). Verify the licensed
webfont against the design and check its character map. The six supplied
TTFs carry no project license and must not be converted for this purpose.

## Verify the build

Restart dev or rebuild after provisioning. Turbopack resolves each missing
family to an empty class before `next/font/local` runs. A partial Thunder pair
keeps the entire display family on fallback. UI and display fall back to
system sans, decorative text to system monospace. The same stacks handle
failed requests. No substitute family is approved for release.

Run `npm run verify` and `npm test -- tests/fonts.spec.ts tests/public-discovery.spec.ts`
against that build. In Chromium check the served WOFF2 and TTF hashes, actual glyphs,
weights, both themes and responsive screenshots. **A green fallback test
does not establish release readiness.** Confirm all four files are present,
all three variables resolve to the intended faces, rights are current, and the
licensed captures have received visual approval.
