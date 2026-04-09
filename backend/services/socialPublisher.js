exports.publishToPlatform = async (platform, content) => {
  // Simulate network latency (e.g. hitting Meta Graph API or Twitter v2 endpoint)
  await new Promise(resolve => setTimeout(resolve, 1500));

  console.log(`[SOCIAL API MOCK] Publishing to ${platform}...`);
  console.log(`[SOCIAL API MOCK] Content length: ${content.length} chars`);

  // Generate deterministic mock URL to verify the frontend UI responds to the backend success payload
  let mockUrl = '';
  const hash = Math.random().toString(36).substring(7);

  if (platform.toLowerCase().includes('instagram')) {
    mockUrl = `https://instagram.com/p/${hash}`;
  } else if (platform.toLowerCase().includes('twitter')) {
    mockUrl = `https://twitter.com/adgenius/status/164${hash}`;
  } else if (platform.toLowerCase().includes('linkedin')) {
    mockUrl = `https://linkedin.com/feed/update/urn:li:activity:705${hash}`;
  } else {
    mockUrl = `https://${platform.toLowerCase()}.com/post/${hash}`;
  }

  return {
    success: true,
    platform: platform,
    url: mockUrl,
    timestamp: new Date()
  };
};
