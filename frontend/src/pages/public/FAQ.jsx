import { useState } from "react";
import { ChevronDown } from "lucide-react";

const categories = {
  "Getting Started": [
    ["How do I create a YUKTRA account?","Use the Get Started or Register page to enter a name, email and password."],
    ["Is YUKTRA ready to use?","The MVP supports profile, developer, project and application workflows against the documented APIs."],
  ],
  "Developer Profiles": [
    ["What can I add to my profile?","You can manage your name, bio, location, avatar, social URLs, availability and skill IDs."],
    ["Can visitors see private data?","Public profiles should only display approved public profile fields. Private email addresses are not shown."],
  ],
  "Projects": [
    ["Who can create a project?","Authenticated developers can submit project creation requests."],
    ["What project statuses are available?","Projects can use IDEA, IN_PROGRESS, COMPLETED or ARCHIVED."],
  ],
  "Applications": [
    ["How do applications work?","An authenticated developer can send a message through a project details page."],
    ["Who reviews applications?","Only the project owner is authorized to review applications. The backend enforces final authorization."],
  ],
  "Membership": [
    ["Are paid plans active?","No. Pro benefits are proposed and payment functionality is outside the MVP."],
  ],
  "Account & Security": [
    ["Are passwords stored by the frontend?","No. Authentication requests send credentials directly to the backend and access tokens remain in React memory."],
  ],
};

export default function FAQ() {
  const [open, setOpen] = useState("Getting Started:0");
  return (
    <div className="public-inner content-page faq-page">
      <div className="public-page-heading centered"><span className="eyebrow">FAQ</span><h1>Answers about YUKTRA</h1><p>Clear information about the current MVP.</p></div>
      {Object.entries(categories).map(([category, questions]) => (
        <section className="faq-category" key={category}><h2>{category}</h2>{questions.map(([question, answer], index) => {
          const key = `${category}:${index}`;
          const expanded = open === key;
          return <div className={`faq-item ${expanded ? "open" : ""}`} key={question}><button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? "" : key)}><span>{question}</span><ChevronDown size={18} /></button>{expanded && <p>{answer}</p>}</div>;
        })}</section>
      ))}
    </div>
  );
}
