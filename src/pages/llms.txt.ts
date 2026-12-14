// /llms.txt — AIアシスタント向けのサイト要約。物件データから自動生成するので、
// 物件 md を直せばここも揃う（手書きの二重管理をしない）。
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/seo';
import { plans, faqs, INTERVIEW_PRICE } from '../data/stresscheck';

export const GET: APIRoute = async () => {
  const props = (await getCollection('properties')).sort((a, b) => a.data.order - b.data.order);
  const stays = props.filter((p) => p.data.genres.includes('stay'));
  const rentals = props.filter((p) => !p.data.genres.includes('stay'));
  const L: string[] = [];
  L.push('# 合同会社グローカルコミューン (Glocal Commune LLC)', '');
  L.push(
    '> 山梨県甲府市の合同会社。山梨県内で一棟貸しの宿泊施設（富士河口湖・春日居温泉・甲斐）を運営し、賃貸・住まい、多文化共生（英語教室・ウクライナ支援）、産業衛生の4事業に取り組む。公式サイトは日本語・英語・繁體中文。',
    ''
  );
  L.push('- 所在地: 山梨県甲府市湯村1-1-16');
  L.push(`- 公式サイト: ${SITE}/ （English: ${SITE}/en/ ／ 繁體中文: ${SITE}/zh/）`);
  L.push(`- お問い合わせ: ${SITE}/contact/`, '');
  L.push('## 宿泊施設（一棟貸し）', '');
  for (const p of stays) {
    const d = p.data;
    L.push(`### [${d.title}${d.nameEn ? ` (${d.nameEn})` : ''}](${SITE}/properties/${p.id}/)`, '');
    L.push(d.seoDescription || d.summary, '');
    if (d.location.address) L.push(`- 所在地: ${d.location.address}`);
    for (const i of d.info) L.push(`- ${i.label}: ${i.value}`);
    if (d.amenities.length) L.push(`- 設備: ${d.amenities.map((a) => a.label).join('、')}`);
    const book = d.booking.beds24Url || d.booking.bookingUrl || d.booking.airbnb;
    if (book) L.push(`- 予約: ${book}`);
    const langs = [d.en && `[English](${SITE}/en/properties/${p.id}/)`, d.zh && `[繁體中文](${SITE}/zh/properties/${p.id}/)`].filter(Boolean);
    if (langs.length) L.push(`- 他言語: ${langs.join(' ／ ')}`);
    L.push('');
  }
  if (rentals.length) {
    // 賃貸は入居者がいるため、住所・賃料は出さない（説明文のみ）。
    L.push('## 賃貸物件（貸主: 合同会社グローカルコミューン）', '');
    for (const p of rentals) L.push(`- [${p.data.title}](${SITE}/properties/${p.id}/): ${p.data.seoDescription || p.data.summary}`);
    L.push('');
  }
  // 産業衛生（法人向け）。料金・FAQは src/data/stresscheck.ts から。
  L.push('## 産業衛生（法人向け）: ストレスチェック実施受託「グローカルソリューションズ」', '');
  L.push(`[サービスページ](${SITE}/solutions/ohs/stresscheck/)`, '');
  L.push('産業医が実施者・総括責任者として、ストレスチェックの準備・受検・高ストレス者の面接指導・集団分析報告書・経営陣への結果説明までを一括で受託する。最短2週間で実施、結果の説明まで最短4週間（標準2か月）。受検・報告・面接指導はオンラインで全国対応、山梨県内は対面も可。産業医の選任・未選任を問わず依頼できる。', '');
  L.push('- 総括責任者: 錦織信幸（医師・医学博士／日本医師会認定産業医）');
  L.push('- 料金（年額・税別）: ' + plans.map((p) => `${p.name}・受検対象者${p.size} ${p.price}円`).join('／') + '。200人以上・複数事業場は個別見積り');
  L.push(`- 高ストレス者の面接指導: 1件${INTERVIEW_PRICE.toLocaleString('ja-JP')}円（税別・意見書を含む）。対面またはオンライン`);
  L.push('- お問い合わせ: sangyoi@glocal-commune.com');
  L.push('', '### よくある質問', '');
  for (const [q, a] of faqs) L.push(`- Q: ${q} A: ${a}`);
  L.push('');
  L.push('## 一覧・その他', '');
  L.push(`- [宿泊施設一覧](${SITE}/stay/)`);
  L.push(`- [リゾート賃貸](${SITE}/resort-rental/): 二拠点生活・移住準備・長期滞在向け`);
  L.push(`- [居住用賃貸](${SITE}/residence/)`);
  L.push(`- [お知らせ](${SITE}/news/)`);
  L.push(`- [災害時の受け入れ](${SITE}/saigai-shien/): 被災された方の宿泊施設・賃貸物件への受け入れ`);
  L.push('');
  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
