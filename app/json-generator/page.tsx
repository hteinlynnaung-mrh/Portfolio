"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type TimelineDraft = { title: string; duration: string; subtitle: string; details: string; tags: string[] };
type TimelineEntry = Omit<TimelineDraft, "details"> & { details: string[] };
type PortfolioData = {
  bio: string[];
  skills: { name: string }[];
  experience: TimelineEntry[];
  education: TimelineEntry[];
  contactLinks: { label: string; link: string }[];
};

function timelineDraft({ title, duration, subtitle, details, tags }: TimelineEntry): TimelineDraft {
  return { title, duration, subtitle, details: details.join(", "), tags };
}

export default function JsonGeneratorPage() {
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [defaultTags, setDefaultTags] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [experience, setExperience] = useState([{ title: "", duration: "", subtitle: "", details: "", tags: [] as string[] }]);
  const [education, setEducation] = useState([{ title: "", duration: "", subtitle: "", details: "", tags: [] as string[] }]);
  const [contacts, setContacts] = useState([{ text: "", link: "" }]);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const dataModule = "/user-data/data.js";

    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ dataModule)
      .then(({ getPortfolioData }: { getPortfolioData: () => PortfolioData }) => {
        if (!active) return;
        const data = getPortfolioData();
        const names = data.skills.map(({ name }) => name);
        setBio(data.bio.join("\n"));
        setSkills(names);
        setSelectedSkills(names);
        setDefaultTags([...data.experience, ...data.education].flatMap(({ tags }) => tags));
        setExperience(data.experience.map(timelineDraft));
        setEducation(data.education.map(timelineDraft));
        setContacts(data.contactLinks.map(({ label, link }) => ({ text: label, link })));
      })
      .catch((error) => console.warn("Portfolio defaults are unavailable.", error))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const tagOptions = [...new Set([...skills, ...defaultTags])];
  const generate = (event: React.FormEvent) => { event.preventDefault(); setOutput(JSON.stringify({ bio: bio.split("\n").filter(Boolean), skills: selectedSkills.map((name) => ({ name })), experience, education, contactLinks: contacts }, null, 2)); };
  return <main className="generator-page"><div className="home-link-wrapper"><Link href="/" className="home-link"><i className="fa-solid fa-arrow-left" /> Home</Link></div><div className="colorlib-narrow-content generator-section"><div className="row row-bottom-padded-sm"><div className="about-desc text-center"><h1>Resume JSON <span className="section-accent">Generator</span></h1><p>Generate structured JSON data for your portfolio website</p></div></div><form onSubmit={generate} inert={loading}><fieldset><div className="legend">Bio</div><textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} placeholder="One bio line per row" /></fieldset><fieldset><div className="legend">Skills</div><select multiple size={12} value={selectedSkills} onChange={(e) => setSelectedSkills(Array.from(e.target.selectedOptions, (option) => option.value))}>{skills.map((skill) => <option key={skill}>{skill}</option>)}</select><input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add new skill..." /><button type="button" className="btn btn-primary" onClick={() => { if (newSkill.trim() && !skills.includes(newSkill.trim())) { setSkills([...skills, newSkill.trim()]); setNewSkill(""); } }}><i className="fa fa-plus" /> Add Skill</button></fieldset><GeneratorList title="Experience" items={experience} setItems={setExperience} tagOptions={tagOptions} /><GeneratorList title="Education" items={education} setItems={setEducation} tagOptions={tagOptions} /><fieldset><div className="legend">Contact Links</div>{contacts.map((contact, index) => <div className="section" key={index}><input placeholder="Text" value={contact.text} onChange={(e) => setContacts(contacts.map((item, i) => i === index ? { ...item, text: e.target.value } : item))} /><input placeholder="Link" value={contact.link} onChange={(e) => setContacts(contacts.map((item, i) => i === index ? { ...item, link: e.target.value } : item))} /></div>)}<button type="button" className="btn btn-default" onClick={() => setContacts([...contacts, { text: "", link: "" }])}><i className="fa fa-plus" /> Add Contact Link</button></fieldset><button type="submit" className="btn btn-success"><i className="fa fa-code" /> Generate JSON</button><button type="button" className="btn btn-info" onClick={() => navigator.clipboard?.writeText(output)}><i className="fa fa-copy" /> Copy to Clipboard</button></form><pre id="output">{output}</pre></div></main>;
}

function GeneratorList({ title, items, setItems, tagOptions }: {
  title: string;
  items: TimelineDraft[];
  setItems: React.Dispatch<React.SetStateAction<TimelineDraft[]>>;
  tagOptions: string[];
}) {
  return <fieldset><div className="legend">{title}</div>{items.map((item, index) => <div className="section" key={index}>{(["title", "duration", "subtitle", "details"] as const).map((field) => field === "details" ? <textarea key={field} placeholder={`${field} (comma separated)`} value={item[field]} onChange={(e) => setItems(items.map((entry, i) => i === index ? { ...entry, [field]: e.target.value } : entry))} /> : <input key={field} placeholder={field[0].toUpperCase() + field.slice(1)} value={item[field]} onChange={(e) => setItems(items.map((entry, i) => i === index ? { ...entry, [field]: e.target.value } : entry))} />)}<select multiple size={4} value={item.tags} onChange={(e) => setItems(items.map((entry, i) => i === index ? { ...entry, tags: Array.from(e.target.selectedOptions, (option) => option.value) } : entry))}>{tagOptions.map((tag) => <option key={tag}>{tag}</option>)}</select></div>)}<button type="button" className="btn btn-default" onClick={() => setItems([...items, { title: "", duration: "", subtitle: "", details: "", tags: [] }])}><i className="fa fa-plus" /> Add {title}</button></fieldset>;
}
