// AI helper with graceful fallback to mock responses when server key is missing

const mockResponses: Record<string, string> = {
  'duration': "I found tasks with duration greater than 1: T1 (User Authentication), T4 (Payment Integration), T6 (Mobile App UI), T7 (Data Analytics), T10 (API Gateway), T13 (Search Functionality), T15 (Notification System), T17 (User Dashboard), T25 (Log Analysis), T30 (Database Optimization), T31 (Real-time Chat), T33 (Data Visualization), T35 (API Security), T38 (User Analytics), T41 (Database Replication), T43 (Data Migration), T47 (API Performance), T60 (Advanced Analytics).",
  'priority': "To change task priority, you can edit the PriorityLevel field directly in the data grid. Priority levels range from 1 (highest) to 5 (lowest).",
  'client': "I found clients with different priority levels. You can filter by priority in the Clients tab. Priority 1 clients: Globex Inc, Massive Dynamic, Oceanic Airlines, Monolith. Priority 5 clients: Umbrella Co, Wayne Enterprises, Pied Piper, Wonka Industries, Biffco.",
  'worker': "Workers have various skills including JavaScript, Python, Java, React, Django, Spring, and more. You can view all worker skills in the Workers tab.",
  'skill': "Workers have various skills including JavaScript, Python, Java, React, Django, Spring, and more. You can view all worker skills in the Workers tab.",
  'rule': "You can create business rules using the Rule Builder panel. Rules include co-run rules, slot restrictions, load limits, and more.",
  'validation': "The system automatically validates your data for missing IDs, duplicate entries, malformed JSON, and other issues. Errors are highlighted in the data grids.",
  'export': "Use the Export panel to download cleaned CSV files and business rules as JSON.",
  'default': "I understand you're asking about the data. You can upload data files, edit them in the grids, create business rules, and export your results. For full AI assistance, please configure your OpenAI API key in the .env.local file."
};

export async function askOpenAI(query: string): Promise<string> {
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.text === 'string' && data.text.length > 0) {
        return data.text;
      }
    }
  } catch {
    // fall through to mock
  }

  // Fallback to simple mock behavior when API is unavailable
  const lowerQuery = query.toLowerCase();
  for (const [key, response] of Object.entries(mockResponses)) {
    if (lowerQuery.includes(key)) return response;
  }
  return mockResponses.default;
}

