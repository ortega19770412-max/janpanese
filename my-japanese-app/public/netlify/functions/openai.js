const https = require('https');

exports.handler = async (event) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return { statusCode: 500, body: JSON.stringify({ text: "오류|오류|API 키가 설정되지 않았습니다." }) };

    const { mode, input } = JSON.parse(event.body);

    let prompt = "";
    if (mode === 'word_game') {
        prompt = `JLPT N5~N3 수준의 일상적인 일본어 단어 1개를 무작위로 선정해줘. 
        반드시 다음 형식을 엄격히 지켜서 '한 줄'로만 답해줘. 다른 설명은 금지.
        형식: 단어|한글발음|뜻
        예시: 링고|링고|사과`;
    } else {
        prompt = `한글 문장 "${input}"을 일본어로 번역해줘. 
        반드시 다음 형식을 지켜서 한 줄로만 답해줘.
        형식: 일본어문장|한글발음|상세설명
        예시: こんにちは|콘니치와|만났을 때 하는 기본 인사`;
    }

    const data = JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8
    });

    const options = {
        hostname: 'api.openai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        }
    };

    return new Promise((resolve) => {
        const req = https.request(options, (res) => {
            let resBody = '';
            res.on('data', (d) => resBody += d);
            res.on('end', () => {
                try {
                    const response = JSON.parse(resBody);
                    const text = response.choices[0].message.content.trim();
                    resolve({ statusCode: 200, body: JSON.stringify({ text }) });
                } catch (e) {
                    resolve({ statusCode: 500, body: JSON.stringify({ text: "오류|오류|응답 처리 실패" }) });
                }
            });
        });
        req.write(data);
        req.end();
    });
};
