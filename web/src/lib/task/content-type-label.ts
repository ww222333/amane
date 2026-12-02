import type { TFunction } from "i18next";
import type { ContentType } from "@/client/types.gen";
import { CONTENT_TYPES } from "@/lib/exhaustive-maps";

/** 任务界面把内容路由枚举译成当前语言; 未知值原样返回. */
export function contentTypeLabel(
  value: string | null | undefined,
  t: TFunction<"tasks">,
): string | null {
  if (value == null || value === "") return null;
  if ((CONTENT_TYPES as readonly string[]).includes(value)) {
    return t(`fields.scrape.content_type.options.${value as ContentType}`);
  }
  return value;
}

/** 展示用: 把 payload 里的 content_type 换成已翻译文案, 不改原始数据. */
export function localizePayloadContentType(
  payload: unknown,
  t: TFunction<"tasks">,
): unknown {
  if (payload == null || typeof payload !== "object" || Array.isArray(payload)) {
    return payload;
  }
  const record = payload as Record<string, unknown>;
  if (typeof record.content_type !== "string") return payload;
  const label = contentTypeLabel(record.content_type, t);
  if (label == null || label === record.content_type) return payload;
  return { ...record, content_type: label };
}
