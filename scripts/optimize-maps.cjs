
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const inputDir = path.join(__dirname, "../src/assets/maps");
const outputDir = path.join(inputDir, "optimized");

async function optimizeMaps() {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = fs.readdirSync(inputDir).filter((file) =>
    /^map-.*\.png$/i.test(file)
  );

  let originalTotal = 0;
  let optimizedTotal = 0;

  for (const file of files) {
    const inputPath = path.join(inputDir, file);
    const outputName = file.replace(/\.png$/i, ".webp");
    const outputPath = path.join(outputDir, outputName);

    const originalSize = fs.statSync(inputPath).size;

    await sharp(inputPath)
      .resize({
        width: 1600,
        withoutEnlargement: true,
      })
      .webp({
        quality: 90,
        effort: 6,
      })
      .toFile(outputPath);

    const optimizedSize = fs.statSync(outputPath).size;

    originalTotal += originalSize;
    optimizedTotal += optimizedSize;

    console.log(
      `${file}: ${(originalSize / 1024).toFixed(1)} KB → ${(optimizedSize / 1024).toFixed(1)} KB`
    );
  }

  console.log("\nImage optimisation complete.");
  console.log(`Original total: ${(originalTotal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Optimized total: ${(optimizedTotal / 1024 / 1024).toFixed(2)} MB`);
  console.log(
    `Space saved: ${((1 - optimizedTotal / originalTotal) * 100).toFixed(1)}%`
  );
}

optimizeMaps().catch((error) => {
  console.error("Image optimisation failed:", error);
  process.exit(1);
});
