"use client";

import { Fragment } from "react";
import { splitGaps, VERDICTS, type Answers, type Group, type Option } from "@/lib/quiz/types";
import { MapFigure } from "./figure";

type Props = { group: Group; answers: Answers; onChange: (patch: Answers) => void };
type Shared = Omit<Props, "group">;

function Options({ options }: { options: Option[] }) {
  return (
    <ul className="option-list">
      {options.map(({ key, text }) => <li key={key}><b>{key}</b> <span>{text}</span></li>)}
    </ul>
  );
}

function Gaps({ line, answers, onChange }: { line: string } & Shared) {
  return splitGaps(line).map((piece, i) =>
    typeof piece === "string" ? <Fragment key={i}>{piece}</Fragment> : (
      <span className="gap" key={i}>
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

function Radios({ n, text, options, answers, onChange }: { n: number; text: string; options: Option[] } & Shared) {
  return (
    <fieldset className="question">
      <legend><b>{n}</b> {text}</legend>
      {options.map(({ key, text: label }, i) => (
        <label className="pick" key={key}>
          <input
            type="radio" name={`cau-${n}`} id={i === 0 ? `cau-${n}` : undefined} checked={answers[n] === key}
            onChange={() => onChange({ [n]: key })}
          />
          <span>{label === key ? key : <><b>{key}</b> {label}</>}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Selects({ items, letters, answers, onChange }: { items: { n: number; text: string }[]; letters: string[] } & Shared) {
  return items.map(({ n, text }) => (
    <label className="select-row" key={n}>
      <span><b>{n}</b> {text}</span>
      <select id={`cau-${n}`} value={answers[n] ?? ""} onChange={(e) => onChange({ [n]: e.target.value })}>
        <option value="" lang="vi">Chọn</option>
        {letters.map((key) => <option key={key}>{key}</option>)}
      </select>
    </label>
  ));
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
          <Selects items={group.items} letters={group.options.map((option) => option.key)} {...shared} />
        </>
      );
    case "map":
      return (
        <>
          <MapFigure figure={group.figure} />
          <Selects items={group.items} letters={group.letters} {...shared} />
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
          <legend lang="vi"><b>{numbers.join(", ")}</b> Đã chọn {chosen.length}/{numbers.length}</legend>
          {group.options.map(({ key, text }, i) => (
            <label className="pick" key={key}>
              <input
                type="checkbox" id={numbers[i] ? `cau-${numbers[i]}` : undefined} checked={chosen.includes(key)}
                disabled={!chosen.includes(key) && chosen.length === numbers.length} onChange={() => toggle(key)}
              />
              <span><b>{key}</b> {text}</span>
            </label>
          ))}
        </fieldset>
      );
    }
    case "gap":
      return (
        <div className={group.flow ? "gap-text flow" : "gap-text"}>
          <h4>{group.title}</h4>
          {group.lines.map((line, i) => line.startsWith("**")
            ? <h5 key={i}>{line.replaceAll("**", "")}</h5>
            : <p key={i}><Gaps line={line} {...shared} /></p>)}
        </div>
      );
    case "table":
      return (
        <div className="gap-text scroll">
          <h4>{group.title}</h4>
          <table className="gap-table">
            <thead><tr>{group.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
            <tbody>
              {group.rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}><Gaps line={cell} {...shared} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
