import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/FAQ.css';

type Section = 'Patterns' | 'Saved designs' | 'Publishing';
const questions: Record<Section, { question: string; answer: string }[]> = {
  Patterns: [
    {question:'Are the crochet patterns free?', answer:'Yes. Every pattern on KNITTY is free to view and download.'},
    {question:'How do I open the instructions?', answer:'Select a pattern, then choose STEP BY STEP GUIDE to open its PDF, image or linked instructions in a new tab.'},
    {question:'Can I download the guide?', answer:'Open a pattern and select STEP BY STEP GUIDE to view its instructions in a new tab; you can save the PDF or image from there. Designs without instructions offer their reference image instead.'},
  ],
  'Saved designs': [
    {question:'How do I save a pattern?', answer:'Log in, open a pattern and click the heart. You can find it later under SAVED PATTERNS.'},
    {question:'Can I remove a saved design?', answer:'Open the same pattern and click the heart again.'},
  ],
  Publishing: [
    {question:'How can I share my own crochet pattern?', answer:'Log in, open MY ACCOUNT, select SHARE A PATTERN, and add an image and a step-by-step guide.'},
    {question:'Which guide formats are supported?', answer:'You can upload a PDF, JPG, PNG or WebP guide, or link to a guide hosted elsewhere.'},
    {question:'Where can others find my designs?', answer:'Your published designs appear in the catalog and on your public profile.'},
  ],
};
export default function FAQ() {
  const [active, setActive] = useState<Section>('Patterns');
  const [open, setOpen] = useState(0);
  return <main className="faq" aria-label="Frequently asked questions">
    <header className="faq__header"><h1 className="faq__title">FAQ</h1><p className="faq__subtitle">Everything you need to explore and share free crochet patterns.</p></header>
    <section className="faq__layout">
      <aside className="faq__sidebar"><div className="faq__categories" role="tablist" aria-label="FAQ categories">
        {(Object.keys(questions) as Section[]).map(section=><button key={section} type="button" className={`faq__categoryBtn ${active===section?'is-active':''}`} role="tab" aria-selected={active===section} onClick={()=>{setActive(section);setOpen(0);}}>{section}</button>)}
      </div></aside>
      <section className="faq__content" role="tabpanel" aria-label={`${active} questions`}><div className="faq__list">
        {questions[active].map((q,i)=><div className={`faq__item ${open===i?'is-open':''}`} key={q.question}>
          <button type="button" className="faq__question" aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}><span className="faq__qText">{q.question}</span><span aria-hidden="true">{open===i?'−':'+'}</span></button>
          <section className="faq__answerWrap" hidden={open!==i}><div className="faq__answer">{q.answer}</div></section>
        </div>)}
      </div><div className="faq__help"><h2 className="faq__helpTitle">Explore the patterns</h2><p className="faq__helpText">Discover something new to make.</p><Link className="faq__helpLink" to="/catalog">VIEW THE CATALOG</Link></div></section>
    </section>
  </main>;
}
