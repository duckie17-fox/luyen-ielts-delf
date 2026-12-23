"use client";

import { Fragment } from "react";
import { splitGaps, VERDICTS, type Answers, type Group, type Option } from "@/lib/quiz/types";

type Props = { group: Group; answers: Answers; onChange: (patch: Answers) => void };

function Options({ options }: { options: Option[] }) {
  return (
    <ul className="option-list" lang="en">
      {options.map(({ key, text }) => <li key={key}><b>{key}</b> <span>{text}</span></li>)}
    </ul>
  );
}

function Gaps({ line, answers, onChange }: { line: string } & Omit<Props, "group">) {
  return splitGaps(line).map((piece) =>
    typeof piece === "string" ? <Fragment key={piece}>{piece}</Fragment> : (
      <span className="gap" key={piece}>
        <b>{piece}</b>
        <input
          id={`cau-${piece}`} aria-label={`Câu ${piece}`} value={answers[piece] ?? ""} maxLength={80}
          autoComplete="off" autoCapitalize="off" spellCheck={false}
          onChange={(e) => onChange({ [piece]: e.target.value })}
        />
      </span>
    ),
  );
}

function Radios({ n, text, options, answers, onChange }: {
  n: number; text: string; options: Option[];
} & Omit<Props, "group">) {
  return (
    <fieldset className="question">
      <legend lang="en"><b>{n}</b> {text}</legend>
      {options.map(({ key, text: label }, i) => (
        <label className="pick" key={key}>
          <input
            type="radio" name={`cau-${n}`} id={i === 0 ? `cau-${n}` : undefined} checked={answers[n] === key}
            onChange={() => onChange({ [n]: key })}
          />
          <span lang="en">{label === key ? key : <><b>{key}</b> {label}</>}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Questions({ group, answers, onChange }: Props) {
  const shared = { answers, onChange };
  switch (group.kind) {
    case "tfng":
    case "ynng": {
      const options = VERDICTS[group.kind].map((key) => ({ key, text: key }));
      return (
        <div className="verdicts">
          {group.items.map((item) => <Radios key={item.n} {...item} options={options} {...shared} />)}
        </div>
      );
    }
    case "choice":
      return group.items.map((item) => <Radios key={item.n} {...item} {...shared} />);
    case "headings":
    case "match":
      return (
        <>
          <Options options={group.options} />
          {group.items.map(({ n, text }) => (
            <label className="select-row" key={n}>
              <span lang="en"><b>{n}</b> {text}</span>
              <select id={`cau-${n}`} value={answers[n] ?? ""} onChange={(e) => onChange({ [n]: e.target.value })}>
                <option value="">Chọn</option>
                {group.options.map(({ key }) => <option key={key}>{key}</option>)}
              </select>
            </label>
          ))}
        </>
      );
    case "multi": {
      const { numbers } = group;
      const chosen = numbers.map((n) => answers[n]).filter(Boolean);
      const toggle = (key: string) => {
        const next = chosen.includes(key) ? chosen.filter((c) => c !== key) : [...chosen, key];
        onChange(Object.fromEntries(numbers.map((n, i) => [n, next[i] ?? ""])));
      };
      return (
        <fieldset className="question">
          <legend><b>{numbers.join(", ")}</b> Đã chọn {chosen.length}/{numbers.length}</legend>
          {group.options.map(({ key, text }, i) => (
            <label className="pick" key={key}>
              <input
                type="checkbox" id={numbers[i] ? `cau-${numbers[i]}` : undefined} checked={chosen.includes(key)}
                disabled={!chosen.includes(key) && chosen.length === numbers.length} onChange={() => toggle(key)}
              />
              <span lang="en"><b>{key}</b> {text}</span>
            </label>
          ))}
        </fieldset>
      );
    }
    case "gap":
      return (
        <div className="gap-text" lang="en">
          <h4>{group.title}</h4>
          {group.lines.map((line) => line.startsWith("**")
            ? <h5 key={line}>{line.replaceAll("**", "")}</h5>
            : <p key={line}><Gaps line={line} {...shared} /></p>)}
        </div>
      );
  }
}
