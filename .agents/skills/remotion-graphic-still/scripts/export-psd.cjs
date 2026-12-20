#!/usr/bin/env node
'use strict';

// Run from the project containing ag-psd and pngjs. Inputs are generated PNGs.
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');

function requireDependencies() {
  try {
    const projectRequire = createRequire(path.join(process.cwd(), 'package.json'));
    return {
      ...projectRequire('ag-psd'),
      PNG: projectRequire('pngjs').PNG,
    };
  } catch (error) {
    throw new Error('Run from a project with ag-psd@34.2.3 and pngjs@7.0.0 installed.', {cause: error});
  }
}

function validatePixels(PNG, filename, reference) {
  const image = PNG.sync.read(fs.readFileSync(filename));
  if (reference && (image.width !== reference.width || image.height !== reference.height)) {
    throw new Error(`Canvas size mismatch: ${filename}`);
  }
  if (!image.data.some((value, index) => index % 4 === 3 && value > 0)) {
    throw new Error(`Empty PNG: ${filename}`);
  }
  return {width: image.width, height: image.height, data: new Uint8ClampedArray(image.data)};
}

function over(destination, source) {
  for (let i = 0; i < destination.length; i += 4) {
    const sourceAlpha = source[i + 3] / 255;
    if (sourceAlpha === 0) continue;
    const destinationAlpha = destination[i + 3] / 255;
    const alpha = sourceAlpha + destinationAlpha * (1 - sourceAlpha);
    for (let c = 0; c < 3; c++) {
      destination[i + c] = Math.round((source[i + c] * sourceAlpha +
        destination[i + c] * destinationAlpha * (1 - sourceAlpha)) / alpha);
    }
    destination[i + 3] = Math.round(alpha * 255);
  }
}

function compare(actual, expected) {
  let total = 0;
  let max = 0;
  let differingPixels = 0;
  for (let i = 0; i < actual.length; i += 4) {
    let pixelMax = 0;
    for (let c = 0; c < 4; c++) {
      const actualValue = c === 3 ? actual[i + c] : actual[i + c] * actual[i + 3] / 255;
      const expectedValue = c === 3 ? expected[i + c] : expected[i + c] * expected[i + 3] / 255;
      const delta = Math.abs(actualValue - expectedValue);
      total += delta;
      pixelMax = Math.max(pixelMax, delta);
    }
    max = Math.max(max, pixelMax);
    if (pixelMax > 8) differingPixels++;
  }
  return {meanDelta: total / actual.length, maxDelta: max,
    differingPixelFraction: differingPixels / (actual.length / 4)};
}

function exportPsd(manifestFilename, outputFilename) {
  const {PNG, writePsdBuffer, readPsd, initializeCanvas} = requireDependencies();
  // Pixel buffers cover the writer's trimming path without a native canvas addon.
  initializeCanvas(() => { throw new Error('Unexpected canvas operation.'); },
    (width, height) => ({width, height, data: new Uint8ClampedArray(width * height * 4)}));
  const manifestPath = path.resolve(manifestFilename);
  const base = path.dirname(manifestPath);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''));
  if (!manifest || typeof manifest.composite !== 'string' || !Array.isArray(manifest.layers) ||
      manifest.layers.length < 2) {
    throw new Error('Manifest requires composite and at least two named PNG layers, bottom to top.');
  }
  const finalImage = validatePixels(PNG, path.resolve(base, manifest.composite));
  if (finalImage.width > 30000 || finalImage.height > 30000) {
    throw new Error('PSD dimensions must not exceed 30000 pixels per side.');
  }
  const outputPath = path.resolve(outputFilename);
  const inputPaths = [path.resolve(base, manifest.composite), ...manifest.layers.map(layer => {
    if (!layer || typeof layer.file !== 'string' || typeof layer.name !== 'string' ||
        !layer.name.trim() || layer.name.length > 200) {
      throw new Error('Each layer needs a non-empty name (max 200 characters) and a PNG file.');
    }
    return path.resolve(base, layer.file);
  })];
  const normalized = filename => process.platform === 'win32' ? filename.toLowerCase() : filename;
  if (inputPaths.some(filename => normalized(filename) === normalized(outputPath))) {
    throw new Error('Output must not overwrite an input.');
  }
  const names = manifest.layers.map(layer => layer.name);
  if (new Set(names).size !== names.length) throw new Error('Layer names must be unique.');
  const merged = new Uint8ClampedArray(finalImage.data.length);
  const children = manifest.layers.map((layer, index) => {
    const imageData = validatePixels(PNG, inputPaths[index + 1], finalImage);
    over(merged, imageData.data);
    return {name: layer.name, left: 0, top: 0, blendMode: 'normal', opacity: 1, imageData};
  });
  const match = compare(merged, finalImage.data);
  if (match.meanDelta > 0.5 || match.differingPixelFraction > 0.005) {
    throw new Error(`Layers do not match final PNG. Fix isolation/order/effects: ${JSON.stringify(match)}`);
  }
  const buffer = writePsdBuffer({
    width: finalImage.width,
    height: finalImage.height,
    bitsPerChannel: 8,
    imageData: finalImage,
    children,
  }, {trimImageData: true, noBackground: true});
  const check = readPsd(buffer, {
    skipLayerImageData: true, skipCompositeImageData: true, skipThumbnail: true,
  });
  if (check.width !== finalImage.width || check.height !== finalImage.height ||
      check.children?.length !== names.length ||
      check.children.some((layer, index) => layer.name !== names[index])) {
    throw new Error('PSD structure failed round-trip validation.');
  }
  fs.mkdirSync(path.dirname(outputPath), {recursive: true});
  fs.writeFileSync(outputPath, buffer);
  return {output: outputPath, width: check.width, height: check.height,
    layers: check.children.length, layerType: 'raster', ...match};
}

if (require.main === module) {
  if (process.argv.length !== 4) {
    console.error('Usage: node export-psd.cjs <manifest.json> <output.psd>');
    process.exitCode = 1;
  } else {
    try {
      console.log(JSON.stringify(exportPsd(process.argv[2], process.argv[3]), null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = {exportPsd};
