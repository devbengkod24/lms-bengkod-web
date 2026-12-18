import type { ReactNode } from "react";
import { layoutImageProps } from "@/app/lib/imageLayout";
import type { PreviewBlock } from "../../types";
import { FileUploadPreview, ImagePreview, VideoPreview } from "./PreviewMedia";
import { RichTextPreview } from "./RichTextPreview";

export function ArticlePreview({ blocks }: { blocks: PreviewBlock[] }) {
  return (
    <div>
      {/* Header: sama persis dengan /kursus */}
      <div className="flex items-center gap-2 mb-3">
        <span className="px-2.5 py-0.5 bg-[#E8F0FE] text-[#1A73E8] text-[10px] font-bold tracking-wider rounded uppercase">
          ARTICLE
        </span>
      </div>

      {/* Blocks */}
      <div className="space-y-8">
        {blocks.length === 0 ? (
          <p className="text-neutral3 italic">Belum ada konten</p>
        ) : (
          blocks.map((block, index) => {
            let Component: ReactNode = null;
            switch (block.type) {
              case "rich_text":
              case "richtext":
                Component = <RichTextPreview content={block.content} withImageLayout />;
                break;
              case "image":
                Component = block.content ? (
                  <img {...layoutImageProps(block.content)} alt="" />
                ) : (
                  <ImagePreview />
                );
                break;
              case "video":
                Component = <VideoPreview src={block.content} />;
                break;
              case "file_upload":
              case "file":
                Component = <FileUploadPreview />;
                break;
              default:
                Component = <div className="text-sm text-neutral3">Unknown: {block.type}</div>;
            }
            return (
              <div key={block.id || index}>
                {Component}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
