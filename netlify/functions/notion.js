const NOTION_TOKEN = process.env.NOTION_TOKEN;
const DATABASE_ID = process.env.DATABASE_ID;
const NOTION_VERSION = '2022-06-28';

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  const path = event.queryStringParameters?.path || '';
  const method = event.httpMethod;

  const notionHeaders = {
    'Authorization': `Bearer ${NOTION_TOKEN}`,
    'Notion-Version': NOTION_VERSION,
    'Content-Type': 'application/json',
  };

  try {
    let url, body;

    // GET /videos — DB에서 전체 목록 조회
    if (method === 'GET' && path === 'videos') {
      url = `https://api.notion.com/v1/databases/${DATABASE_ID}/query`;
      const res = await fetch(url, {
        method: 'POST',
        headers: notionHeaders,
        body: JSON.stringify({
          sorts: [{ timestamp: 'created_time', direction: 'descending' }],
        }),
      });
      const data = await res.json();
      const videos = (data.results || []).map(page => ({
        id: page.id,
        title: page.properties['타이틀']?.title?.[0]?.plain_text || '',
        url: page.properties['영상 링크']?.url || '',
        thumb: page.properties['썸네일']?.files?.[0]?.external?.url
          || page.properties['썸네일']?.files?.[0]?.file?.url
          || null,
        tags: page.properties['스타일']?.multi_select?.map(t => t.name) || [],
      }));
      return { statusCode: 200, headers, body: JSON.stringify(videos) };
    }

    // POST /videos — 새 영상 추가
    if (method === 'POST' && path === 'videos') {
      const payload = JSON.parse(event.body);
      url = `https://api.notion.com/v1/pages`;
      body = {
        parent: { database_id: DATABASE_ID },
        properties: {
          '타이틀': { title: [{ text: { content: payload.title } }] },
          '영상 링크': { url: payload.url },
          '스타일': { multi_select: payload.tags.map(t => ({ name: t })) },
          ...(payload.thumb ? { '썸네일': { files: [{ name: 'thumb', external: { url: payload.thumb } }] } } : {}),
        },
      };
      const res = await fetch(url, { method: 'POST', headers: notionHeaders, body: JSON.stringify(body) });
      const data = await res.json();
      return { statusCode: 200, headers, body: JSON.stringify({ id: data.id }) };
    }

    // PATCH /videos — 영상 수정
    if (method === 'PATCH' && path === 'videos') {
      const payload = JSON.parse(event.body);
      url = `https://api.notion.com/v1/pages/${payload.id}`;
      body = {
        properties: {
          '타이틀': { title: [{ text: { content: payload.title } }] },
          '영상 링크': { url: payload.url },
          '스타일': { multi_select: payload.tags.map(t => ({ name: t })) },
          '썸네일': payload.thumb
            ? { files: [{ name: 'thumb', external: { url: payload.thumb } }] }
            : { files: [] },
        },
      };
      const res = await fetch(url, { method: 'PATCH', headers: notionHeaders, body: JSON.stringify(body) });
      const data = await res.json();
      return { statusCode: 200, headers, body: JSON.stringify({ id: data.id }) };
    }

    // DELETE /videos — 영상 삭제 (아카이브 처리)
    if (method === 'DELETE' && path === 'videos') {
      const payload = JSON.parse(event.body);
      url = `https://api.notion.com/v1/pages/${payload.id}`;
      body = { archived: true };
      await fetch(url, { method: 'PATCH', headers: notionHeaders, body: JSON.stringify(body) });
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not found' }) };

  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
