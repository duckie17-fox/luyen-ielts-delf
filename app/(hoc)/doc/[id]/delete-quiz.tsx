"use client";

import { deleteQuiz } from "../actions";

export function DeleteQuiz({ id }: { id: number }) {
  return (
    <form action={deleteQuiz} onSubmit={(event) => {
      if (!window.confirm("Xóa hẳn lượt làm bài này?")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button className="link-button">Xóa lượt này</button>
    </form>
  );
}
