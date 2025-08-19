// api/approve.js

export default async function handler(req, res) {
  // 检查请求方法是否为POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // 从请求体中获取评论数据
  const { data } = req.body;

  // 检查评论是否处于待审核状态
  if (data.status !== 'PENDING') {
    console.log('Comment is not pending, skipping approval.');
    return res.status(200).json({ message: 'Skipped: Comment not pending.' });
  }

  // 从环境变量中获取Cusdis的API信息
  const CUSDIS_API_ENDPOINT = process.env.CUSDIS_API_ENDPOINT;
  const CUSDIS_API_KEY = process.env.CUSDIS_API_KEY;

  if (!CUSDIS_API_ENDPOINT || !CUSDIS_API_KEY) {
    console.error('API endpoint or key is not configured in environment variables.');
    return res.status(500).json({ message: 'Server configuration error.' });
  }

  try {
    // 构建API请求URL
    const approveUrl = `${CUSDIS_API_ENDPOINT}/comments/${data.id}/approve`;

    // 发送批准请求
    const response = await fetch(approveUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CUSDIS_API_KEY}`,
      },
    });

    // 检查API响应
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to approve comment: ${response.status} ${errorText}`);
    }

    console.log(`Successfully approved comment ${data.id}`);
    res.status(200).json({ message: 'Comment approved successfully.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `An error occurred: ${error.message}` });
  }
}
