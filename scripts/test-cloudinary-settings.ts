import assert from "node:assert/strict";

async function main() {
  process.env.CLOUDINARY_CLOUD_NAME = "demo";
  const { collectSettingReferences } = await import(
    "../src/lib/cloudinary-references"
  );

  const result = collectSettingReferences([
    { value: "/images/andika-profile.png" },
    {
      value:
        "https://res.cloudinary.com/demo/image/upload/v123/andika-vault/avatar.png",
    },
    {
      value:
        '<p><img src="https://res.cloudinary.com/demo/image/upload/v123/andika-vault/inline.png" /></p>',
    },
  ]);

  assert.deepEqual(result.urls, [
    "https://res.cloudinary.com/demo/image/upload/v123/andika-vault/avatar.png",
  ]);
  assert.equal(result.bodies.length, 3);
  assert.ok(
    result.bodies.some((body) => body.includes("andika-vault/inline")),
    "inline image URLs stay in the body reference list"
  );

  console.log("cloudinary settings tests passed");
}

main();
