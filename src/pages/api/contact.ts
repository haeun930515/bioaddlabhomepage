import type { NextApiRequest, NextApiResponse } from 'next';
import multiparty from 'multiparty';
import nodemailer from 'nodemailer';
import fs from 'fs';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const form = new multiparty.Form();

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error('폼 파싱 실패:', err);
      return res.status(500).json({ error: '폼 파싱 실패' });
    }

    // 메일 계정은 코드에 두지 않고 환경 변수로 받는다
    const user = process.env.CONTACT_GMAIL_USER;
    const pass = process.env.CONTACT_GMAIL_APP_PASSWORD;
    if (!user || !pass) {
      console.error('메일 설정 없음: CONTACT_GMAIL_USER, CONTACT_GMAIL_APP_PASSWORD');
      return res.status(500).json({ error: '메일 설정 없음' });
    }
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });

    const mailOptions: {
      from: string;
      to: string;
      subject: string;
      text: string;
      attachments?: { filename: string; content: Buffer }[];
    } = {
      from: user,
      to: process.env.CONTACT_TO || user,
      subject: `[문의] ${fields.name?.[0] || ''}`,
      text: `
문의 유형: ${fields.type?.[0] || ''}
성함: ${fields.name?.[0] || ''}
이메일: ${fields.email?.[0] || ''}
회사명: ${fields.company?.[0] || ''}
전화번호: ${fields.phone?.[0] || ''}

문의 내용:
${fields.message?.[0] || ''}
      `,
    };

    const uploaded = files.file?.[0];
    if (uploaded?.originalFilename && uploaded.size > 0) {
      const buffer = fs.readFileSync(uploaded.path);
      mailOptions.attachments = [
        {
          filename: uploaded.originalFilename || '첨부파일',
          content: buffer,
        },
      ];
    }

    try {
      await transporter.sendMail(mailOptions);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('메일 전송 실패:', error);
      return res.status(500).json({ success: false });
    }
  });
}