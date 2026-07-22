const fs = require('fs');

async function verify() {
  const host = 'http://localhost:3001';
  console.log(`Starting verification on ${host}...`);

  try {
    // 1. Fetch Home Page
    console.log('Fetching Home Page...');
    const homeRes = await fetch(`${host}/`);
    if (!homeRes.ok) {
      throw new Error(`Home page returned status ${homeRes.status}`);
    }
    const homeHtml = await homeRes.text();
    console.log(`Fetched Home Page successfully. Length: ${homeHtml.length}`);

    // Verify Home Page criteria
    const hasHero = homeHtml.includes("Premium Digital Marketplace") || homeHtml.includes("True Star BD Ltd.");
    const hasCategories = homeHtml.includes("Explore Categories") || homeHtml.includes("Video Games") || homeHtml.includes("Gift Cards");

    console.log(`Home page Hero check: ${hasHero}`);
    console.log(`Home page Categories check: ${hasCategories}`);

    // Extract snippet around the matched terms
    let heroSnippet = '';
    if (homeHtml.includes("Premium Digital Marketplace")) {
      const idx = homeHtml.indexOf("Premium Digital Marketplace");
      heroSnippet = homeHtml.slice(Math.max(0, idx - 100), idx + 100);
    } else if (homeHtml.includes("True Star BD Ltd.")) {
      const idx = homeHtml.indexOf("True Star BD Ltd.");
      heroSnippet = homeHtml.slice(Math.max(0, idx - 100), idx + 100);
    }

    let categorySnippet = '';
    if (homeHtml.includes("Explore Categories")) {
      const idx = homeHtml.indexOf("Explore Categories");
      categorySnippet = homeHtml.slice(Math.max(0, idx - 100), idx + 100);
    } else if (homeHtml.includes("Video Games")) {
      const idx = homeHtml.indexOf("Video Games");
      categorySnippet = homeHtml.slice(Math.max(0, idx - 100), idx + 100);
    }

    // 2. Fetch Search Page
    console.log('Fetching Search Page...');
    const searchRes = await fetch(`${host}/search`);
    if (!searchRes.ok) {
      throw new Error(`Search page returned status ${searchRes.status}`);
    }
    const searchHtml = await searchRes.text();
    console.log(`Fetched Search Page successfully. Length: ${searchHtml.length}`);

    // Verify Search Page criteria
    const hasInput = searchHtml.includes("<input") && searchHtml.toLowerCase().includes("search products");
    const hasFilters = searchHtml.includes("Filters") || searchHtml.includes("Category") || searchHtml.includes("Price Range");

    console.log(`Search page Input check: ${hasInput}`);
    console.log(`Search page Filters check: ${hasFilters}`);

    let inputSnippet = '';
    const inputIdx = searchHtml.indexOf("<input");
    if (inputIdx !== -1) {
      inputSnippet = searchHtml.slice(inputIdx, inputIdx + 300);
    }

    let filterSnippet = '';
    if (searchHtml.includes("Filters")) {
      const idx = searchHtml.indexOf("Filters");
      filterSnippet = searchHtml.slice(Math.max(0, idx - 100), idx + 150);
    } else if (searchHtml.includes("Category")) {
      const idx = searchHtml.indexOf("Category");
      filterSnippet = searchHtml.slice(Math.max(0, idx - 100), idx + 150);
    }

    const results = {
      host,
      home: {
        status: homeRes.status,
        hasHero,
        hasCategories,
        heroSnippet: heroSnippet.trim(),
        categorySnippet: categorySnippet.trim()
      },
      search: {
        status: searchRes.status,
        hasInput,
        hasFilters,
        inputSnippet: inputSnippet.trim(),
        filterSnippet: filterSnippet.trim()
      }
    };

    console.log('Verification Results:', JSON.stringify(results, null, 2));
    fs.writeFileSync('verification_results.json', JSON.stringify(results, null, 2));

  } catch (err) {
    console.error('Verification failed:', err);
    process.exit(1);
  }
}

verify();
