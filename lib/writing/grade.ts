import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BudgetExceededError } from "@/lib/budget";
import { askClaude, ClaudeError, hasClaudeKey } from "@/lib/claude";
import { readGrading, ReplyError } from "./chat";
import { checkFeedback, feedbackSchema } from "./feedback";
import { RUBRIC_VERSION, SYSTEM, userPrompt, type EssayToGrade, type PreviousError } from "./prompt";

export type GradeResult = { status: "graded" | "busy" } | { status: "failed"; error: string };

/** Bài cần chấm, kèm lỗi của lần viết trước nếu là bài viết lại. */
export async function readForGrading(db: SupabaseClient, id: number): Promise<{ attempt: EssayToGrade; previous: PreviousError[] }> {
  const attempt = await db
    .from("writing_attempts")
    .select("task, prompt, figure, essay, words, parent_id")
    .eq("id", id)
    .single<EssayToGrade & { parent_id: number | null }>();
  if (attempt.error) throw new Error(`readForGrading: ${attempt.error.message}`);
  if (attempt.data.parent_id === null) return { attempt: attempt.data, previous: [] };
  const { data, error } = await db
    .from("errors").select("quote, fix, category").eq("writing_id", attempt.data.parent_id).order("position");
  if (error) throw new Error(`readForGrading: ${error.message}`);
  return { attempt: attempt.data, previous: data };
}

/** Kết quả lấy từ ứng dụng chat ghi model này, để không lẫn với điểm chấm qua API. */
export const CHAT_MODEL = "chat";

export async function gradeFromChat(db: SupabaseClient, id: number, reply: string): Promise<GradeResult> {
  const { attempt, previous } = await readForGrading(db, id);
  let checked;
  try {
    checked = readGrading(reply, id, attempt.essay, previous.length);
  } catch (cause) {
    if (cause instanceof ReplyError) return { status: "failed", error: cause.message };
    throw cause;
  }
  const { error } = await db.rpc("save_feedback", {
    p_id: id, p_feedback: checked.feedback, p_band: checked.band, p_model: CHAT_MODEL,
    p_rubric_version: RUBRIC_VERSION, p_errors: checked.rows,
  });
  if (error) {
    console.error("gradeFromChat", error.message);
    return { status: "failed", error: "Chưa lưu được. Tải lại trang xem bài đã có kết quả chưa, rồi thử lại." };
  }
  return { status: "graded" };
}

export async function gradeAttempt(db: SupabaseClient, id: number): Promise<GradeResult> {
  if (!hasClaudeKey()) return { status: "failed", error: "Chưa có khóa Claude API nên chưa chấm được." };

  const claim = await db.rpc("claim_grading", { p_id: id });
  if (claim.error) throw new Error(`claim_grading: ${claim.error.message}`);
  if (!claim.data) return { status: "busy" };

  try {
    const { attempt, previous } = await readForGrading(db, id);
    const { data, model } = await askClaude(db, {
      task: "writing",
      model: "claude-opus-5-6",
      effort: "medium",
      maxTokens: 24_000, // khoảng gấp đôi một bài sửa đầy đủ, gồm cả phần suy nghĩ
      system: SYSTEM,
      prompt: userPrompt(attempt, previous),
      schema: feedbackSchema,
    });
    const checked = checkFeedback(data, attempt.essay, previous.length);
    if (checked.dropped) console.warn(`Bài ${id}: bỏ ${checked.dropped} thẻ trích sai nguyên văn`);

    const save = () =>
      db.rpc("save_feedback", {
        p_id: id, p_feedback: checked.feedback, p_band: checked.band, p_model: model,
        p_rubric_version: RUBRIC_VERSION, p_errors: checked.rows,
      });
    // Kết quả đã trả tiền, nên thử lưu thêm một lần trước khi bỏ.
    const error = (await save()).error && (await save()).error;
    if (error) throw new Error(`save_feedback: ${error.message}`);
    return { status: "graded" };
  } catch (cause) {
    await db.from("writing_attempts").update({ grading_started_at: null }).eq("id", id);
    if (cause instanceof ClaudeError || cause instanceof BudgetExceededError)
      return { status: "failed", error: cause.message };
    console.error("gradeAttempt", cause);
    return { status: "failed", error: "Chấm chưa được. Bài viết vẫn còn, thử lại sau." };
  }
}
