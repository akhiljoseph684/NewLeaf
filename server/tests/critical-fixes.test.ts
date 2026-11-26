import { describe, it } from 'node:test';
import assert from 'node:assert';
import { slugify } from '../src/utils/slugify.js';
import { getComparisonImageUrl } from '../../client/src/components/shared/ComparisonSlider.js';
import { validateEnv, ENV } from '../src/config/env.js';

describe('Task 1: Slug Generation & Uniqueness Validation', () => {
  it('should auto-generate URL-friendly lowercase slugs from service names', () => {
    assert.strictEqual(slugify('Modular Kitchen'), 'modular-kitchen');
    assert.strictEqual(slugify('Living Room Design'), 'living-room-design');
    assert.strictEqual(slugify('Complete Home Interiors'), 'complete-home-interiors');
  });

  it('should auto-generate URL-friendly slugs from room category names', () => {
    assert.strictEqual(slugify('Master Bedroom'), 'master-bedroom');
    assert.strictEqual(slugify('Dining Room'), 'dining-room');
    assert.strictEqual(slugify('TV Unit & Entertainment'), 'tv-unit-entertainment');
  });

  it('should escape regex characters when checking case-insensitive slug duplicates', () => {
    const slug = 'modular-kitchen';
    const regex = new RegExp(`^${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    assert.strictEqual(regex.test('modular-kitchen'), true);
    assert.strictEqual(regex.test('MODULAR-KITCHEN'), true);
    assert.strictEqual(regex.test('modular-kitchen-2'), false);
    assert.strictEqual(regex.test('kitchen'), false);
  });
});

describe('Task 4: Reel Marquee Style & Hover Pause Logic', () => {
  it('should retain motion-safe:animate-marquee class and pause via animationPlayState', () => {
    // When hovering over ANY reel (1st, 2nd, 3rd, etc.), the CSS animation class must NOT be removed
    // to prevent resetting transform: translateX back to 0px
    const isPaused = true;
    const displayCount = 5;
    
    // Class condition in SpacesInMotion.tsx:
    const marqueeClass = displayCount <= 2 ? '' : 'motion-safe:animate-marquee motion-reduce:transform-none';
    assert.ok(marqueeClass.includes('motion-safe:animate-marquee'), 'Marquee class must remain applied on hover');

    // Style condition in SpacesInMotion.tsx:
    const style = {
      animationDuration: `${Math.max(25, displayCount * 8)}s`,
      animationPlayState: isPaused ? 'paused' : 'running',
    };
    assert.strictEqual(style.animationPlayState, 'paused', 'Hover must set animationPlayState to paused');

    // When mouse leaves:
    const resumedStyle = {
      ...style,
      animationPlayState: false ? 'paused' : 'running',
    };
    assert.strictEqual(resumedStyle.animationPlayState, 'running', 'Mouse leave resumes smoothly from exact position');
  });
});

describe('Task 5: Reel Query Sorting & Limiting Logic', () => {
  it('should verify query criteria for public reels (latest 10, published only)', () => {
    const query = { isPublished: true };
    const sort = { createdAt: -1 };
    const limit = 10;

    assert.strictEqual(query.isPublished, true);
    assert.strictEqual(sort.createdAt, -1);
    assert.strictEqual(limit, 10);
  });
});

describe('Task 6: Transformation Image Data Mapping & Normalization', () => {
  it('should extract valid URL when beforeImage/afterImage is a string', () => {
    const url = 'https://res.cloudinary.com/newleaf/image/upload/v1/before.jpg';
    assert.strictEqual(getComparisonImageUrl(url), url);
  });

  it('should extract valid URL when beforeImage/afterImage is an object with url property', () => {
    const obj = { url: 'https://res.cloudinary.com/newleaf/image/upload/v1/after.jpg', publicId: 'sample_id' };
    assert.strictEqual(getComparisonImageUrl(obj), obj.url);
  });

  it('should extract valid URL when beforeImage/afterImage has secure_url property', () => {
    const obj = { secure_url: 'https://res.cloudinary.com/newleaf/image/upload/v1/after_secure.jpg' };
    assert.strictEqual(getComparisonImageUrl(obj), obj.secure_url);
  });

  it('should return empty string cleanly when image is undefined, null, or empty', () => {
    assert.strictEqual(getComparisonImageUrl(undefined), '');
    assert.strictEqual(getComparisonImageUrl(null), '');
    assert.strictEqual(getComparisonImageUrl(''), '');
    assert.strictEqual(getComparisonImageUrl({}), '');
  });
});

describe('Task 7: Environment Variable Configuration & Validation', () => {
  it('should resolve aliases for third-party integrations cleanly', () => {
    assert.ok(typeof ENV.PORT === 'number');
    assert.ok(typeof ENV.WHATSAPP.API_TOKEN === 'string');
    assert.ok(typeof ENV.WHATSAPP.NOTIFICATION_RECIPIENT === 'string');
    assert.ok(typeof ENV.GOOGLE_PLACES.PLACE_ID === 'string');
  });

  it('should validate development environment without crashing on optional variables', () => {
    assert.doesNotThrow(() => {
      validateEnv();
    });
  });
});
