import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allProducts } from '../lib/data/index';
import { imageSceneScore, selectCategoryScenes, selectHeroScene } from '../lib/page-content';

test('scene scoring favors true lifestyle imagery over silo and dimensional images', () => {
  assert.ok(imageSceneScore('MagicTrack_Spice_Turntable_LifeStyle.png', 5) > imageSceneScore('MagicTrack_Spice_Turntable_Silo_Propped.png', 0));
  assert.ok(imageSceneScore('product_being_used_in_room.jpg', 2) > imageSceneScore('product_dimensions_environment.png', 4));
});

test('hero selects the traceable non-first MagicTrack lifestyle image', () => {
  const scene = selectHeroScene(allProducts);
  assert.equal(scene.product.title, 'MagicTrack™ Spice Turntable');
  assert.match(scene.image, /MagicTrack_Spice_Turntable_LifeStyle\.png/i);
  assert.notEqual(scene.image, scene.product.images[0]);
});

test('category scenes are deterministic, unique and avoid each product first image', () => {
  const first = selectCategoryScenes(allProducts);
  const second = selectCategoryScenes(allProducts);
  assert.deepEqual(first, second);
  assert.deepEqual(first.map((scene) => scene.slug), ['kitchen', 'bathroom', 'closet', 'garage']);
  assert.equal(new Set(first.map((scene) => scene.image)).size, 4);
  for (const scene of first) assert.notEqual(scene.image, scene.product.images[0]);
  assert.match(first[0].image, /MagicTrack_Spice_Turntable_LifeStyle/i);
  assert.match(first[1].image, /s0yuji1qbz9ehyervv8s/i);
  assert.match(first[2].image, /gdnkccgsgoquldjacx2e/i);
  assert.match(first[3].image, /being_used/i);
});
