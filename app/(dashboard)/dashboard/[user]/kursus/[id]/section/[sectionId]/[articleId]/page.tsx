"use client";
import {
  getAdminDetailArticleCourse,
  putAdminArticleCourses,
} from "@/app/api/admin/course";
import Button from "@/app/component/general/Button";
import Input from "@/app/component/general/Input";
import MarkdownReader from "@/app/component/general/MarkdownReader";
import CrepeEditor from "@/app/component/markdown-editor/Crepe";
import { MilkdownEditor } from "@/app/component/markdown-editor/MilkdownEditor";
import { MilkdownProvider } from "@milkdown/react";
import MarkdownEditor from "@uiw/react-markdown-editor";
import { marked } from "marked";

import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";

import { usePathname } from "next/navigation";
import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

  const parseYoutube = (md: string) => {
    return md.replace(
      /(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/g,
      (match, url, id) => {
        return `
  <div style="position:relative;width:100%;padding-bottom:56.25%;margin-top:16px;margin-bottom:16px;">
    <iframe
      src="https://www.youtube.com/embed/${id}"
      style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:8px;"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen>
    </iframe>
  </div>
  `;
      }
    );
  };

const copyIcon = `
  <svg xmlns="http://www.w3.org/2000/svg" 
    width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
    viewBox="0 0 24 24">
    <rect x="9" y="9" width="13" height="13" rx="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4
            a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
  `;
const renderer = new marked.Renderer();

renderer.code = ({ text, lang }) => {
  let language = "plaintext";
  let title: string | null = null;

  if (lang) {
    const parts = lang.split(" ");
    const detected = parts[0];
    language = hljs.getLanguage(detected) ? detected : "plaintext";

    const titleMatch = lang.match(/title="(.+?)"/);
    if (titleMatch) {
      title = titleMatch[1];
    }
  }

  let highlighted = "";
  try {
    highlighted = hljs.highlight(text, { language }).value;
  } catch {
    highlighted = hljs.highlightAuto(text).value;
  }

  const encoded = encodeURIComponent(text);

  const isCLI = ["bash", "shell", "sh"].includes(language);

  if (isCLI) {
    return `
      <div class="terminal-block">
        <div class="terminal-header">
          <div class="terminal-left">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span class="title">${title ?? "Terminal"}</span>
          </div>

          <button class="copy-btn" data-code="${encoded}">
            ${copyIcon}
          </button>
        </div>

        <pre><code class="hljs language-${language}">${highlighted}</code></pre>
      </div>
    `;
  }

  // kalau ADA title → pakai header
  if (title) {
    return `
      <div class="terminal-block">
        <div class="terminal-header">
          <div class="terminal-left">
          <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span class="title">${title}</span>
          </div>

          <button class="copy-btn" data-code="${encoded}">
            ${copyIcon}
          </button>
        </div>

        <pre><code class="hljs language-${language}">${highlighted}</code></pre>
      </div>
    `;
  }
  return `
    <div class="code-block">
      <button class="copy-btn" data-code="${encoded}">
        ${copyIcon}
      </button>

      <pre><code class="hljs language-${language}">${highlighted}</code></pre>
    </div>
  `;
};

const EditArticleKursusPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];
  const sectionId = segments[segments.indexOf("section") + 1];
  const articleId = segments[segments.indexOf("section") + 2];

  const [editorType, setEditorType] = useState<"milkdown" | "markdown">(
    "markdown"
  );
  const [showPreview, setShowPreview] = useState(false);
  const [previewPosition, setPreviewPosition] = useState<"right" | "bottom">(
    "right"
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editorWidth, setEditorWidth] = useState("50%");
  const [editorHeight, setEditorHeight] = useState("70vh");
  const [isResizing, setIsResizing] = useState(false);

  const [error, setError] = useState("");
  const [article, setArticle] = useState({
    id: 0,
    section_id: 0,
    title: "",
    content: "",
    sort_order: 0,
  });


  // Refs for scroll position preservation
  const editorRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const lastScrollPosition = useRef<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responsDetailArticle = await getAdminDetailArticleCourse(
          courseId,
          sectionId,
          articleId
        );
        setArticle(responsDetailArticle.data);
      } catch (err) {
        setError("Failed to load data. Please try again.");
      }
    };
    fetchData();
  }, [courseId, sectionId, articleId]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleResize = () => {
      if (!isFullscreen) {
        const availableHeight = window.innerHeight - 200; // Account for header, form elements, etc.
        setEditorHeight(`${Math.max(400, availableHeight)}px`);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("resize", handleResize);

    // Set initial height
    handleResize();

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("resize", handleResize);
    };
  }, [isFullscreen]);

  //Copy Logic
  useEffect(() => {
    const handleCopy = (e: any) => {
      const target = e.target.closest(".copy-btn");
      if (!target) return;

      const code = decodeURIComponent(target.getAttribute("data-code"));

      navigator.clipboard.writeText(code);

      // optional feedback
      target.innerHTML = "✅";
      setTimeout(() => {
        target.innerHTML = copyIcon;
      }, 1000);
    };

    document.addEventListener("click", handleCopy);

    return () => {
      document.removeEventListener("click", handleCopy);
    };
  }, []);

  // Optimized content change handler with debouncing
  const handleContentChange = useCallback((value: string) => {
    // Store current scroll position before update
    if (editorRef.current) {
      const editorElement = editorRef.current.querySelector(
        ".w-md-editor-text-container, .milkdown-editor"
      );
      if (editorElement) {
        lastScrollPosition.current = editorElement.scrollTop;
      }
    }

    setArticle((prev) => ({ ...prev, content: value }));

    // Restore scroll position after update
    requestAnimationFrame(() => {
      if (editorRef.current) {
        const editorElement = editorRef.current.querySelector(
          ".w-md-editor-text-container, .milkdown-editor"
        );
        if (editorElement) {
          editorElement.scrollTop = lastScrollPosition.current;
        }
      }
    });
  }, []);

  const handleUpdateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await putAdminArticleCourses(
        courseId,
        sectionId,
        articleId,
        article.title,
        article.content
      );
      toast.success("Successfully changed the article");
    } catch (error: any) {
      toast.error(`Failed to change the article: ${error.message}`);
    }
  };

  const toggleFullscreen = useCallback(() => {
    const editorContainer = document.getElementById("editor-container");
    if (editorContainer) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        editorContainer.requestFullscreen();
      }
    }
  }, []);

  const togglePreview = useCallback(() => {
    setShowPreview((prev) => !prev);
  }, []);

  const handleEditorTypeChange = useCallback(
    (type: "milkdown" | "markdown") => {
      // Store scroll position before switching
      if (editorRef.current) {
        const editorElement = editorRef.current.querySelector(
          ".w-md-editor-text-container, .milkdown-editor"
        );
        if (editorElement) {
          lastScrollPosition.current = editorElement.scrollTop;
        }
      }

      setEditorType(type);

      // Restore scroll position after switching
      setTimeout(() => {
        if (editorRef.current) {
          const editorElement = editorRef.current.querySelector(
            ".w-md-editor-text-container, .milkdown-editor"
          );
          if (editorElement) {
            editorElement.scrollTop = lastScrollPosition.current;
          }
        }
      }, 100);
    },
    []
  );

  // Memoized components to prevent unnecessary re-renders
  const TabMenu = useMemo(
    () => (
      <div
        className={`mb-4 border-b ${isFullscreen ? "bg-white shadow-sm" : ""}`}
      >
        <div className="flex space-x-1">
          <button
            type="button"
            className={`py-2 px-4 transition-all relative ${
              editorType === "milkdown"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => handleEditorTypeChange("milkdown")}
          >
            Milkdown Editor
          </button>
          <button
            type="button"
            className={`py-2 px-4 transition-all relative ${
              editorType === "markdown"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
            onClick={() => handleEditorTypeChange("markdown")}
          >
            Markdown Editor
          </button>
          <div className="flex-1" />
          <button
            type="button"
            className="py-2 px-4 text-gray-500 hover:text-gray-700"
            onClick={togglePreview}
          >
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>
          <button
            type="button"
            className="py-2 px-4 text-gray-500 hover:text-gray-700"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isFullscreen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5"
                />
              )}
            </svg>
          </button>
        </div>
      </div>
    ),
    [
      editorType,
      showPreview,
      isFullscreen,
      handleEditorTypeChange,
      togglePreview,
      toggleFullscreen,
    ]
  );

  // Memoized preview content
  const previewContent = useMemo(() => {
  const content = parseYoutube(article.content);
  return marked.parse(content, { renderer }) as string;
}, [article.content]);

  const handleResizeStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizing(true);

      const container = e.currentTarget.previousElementSibling as HTMLElement;
      const previewContainer = e.currentTarget
        .nextElementSibling as HTMLElement;
      const parentContainer = container.parentElement as HTMLElement;
      const startX = e.clientX;
      const startWidth = container.offsetWidth;
      const parentWidth = parentContainer.offsetWidth;
      const resizerWidth = isFullscreen ? 20 : 4;

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      const handleMouseMove = (e: MouseEvent) => {
        requestAnimationFrame(() => {
          const dx = e.clientX - startX;
          const minWidth = 250;
          const maxWidth = parentWidth - 250 - resizerWidth;
          const newWidthPx = Math.max(
            minWidth,
            Math.min(maxWidth, startWidth + dx)
          );

          const newWidthPercent = (newWidthPx / parentWidth) * 100;
          const newWidthPercentStr = `${newWidthPercent}%`;

          setEditorWidth(newWidthPercentStr);
          container.style.width = `${newWidthPx}px`;

          if (previewContainer) {
            const previewWidth = parentWidth - newWidthPx - resizerWidth;
            previewContainer.style.width = `${previewWidth}px`;
          }
        });
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";

        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [isFullscreen]
  );

  const EditorContent = useMemo(
    () => (
      <div
        className={`flex relative ${isFullscreen ? "h-full w-full" : "gap-4"} ${
          isResizing ? "select-none" : ""
        }`}
        style={{
          height: isFullscreen ? "100%" : editorHeight,
        }}
      >
        <div
          ref={editorRef}
          className="transition-all duration-300 ease-in-out overflow-hidden"
          style={{
            width: showPreview ? editorWidth : "100%",
            minWidth: "250px",
            height: isFullscreen ? "100%" : editorHeight,
            transition: isResizing ? "none" : "width 0.3s ease-in-out",
          }}
        >
          {editorType === "milkdown" ? (
            <MilkdownProvider>
              <div className="h-full overflow-auto">
                <MilkdownEditor
                  content={article.content}
                  onChange={handleContentChange}
                />
              </div>
            </MilkdownProvider>
          ) : (
            <div className="h-full">
              <MarkdownEditor
                value={article.content}
                onChange={handleContentChange}
                className="w-full h-full"
                height={isFullscreen ? "100%" : editorHeight}
                data-color-mode="light"
              />
            </div>
          )}
        </div>

        {showPreview && (
          <>
            <div
              className={`cursor-col-resize bg-gray-200 hover:bg-blue-400 transition-all duration-200 relative group ${
                isFullscreen ? "w-1 mx-2" : "w-1"
              } ${isResizing ? "bg-blue-500" : ""}`}
              style={{
                height: isFullscreen ? "100%" : editorHeight,
              }}
              onMouseDown={handleResizeStart}
            >
              <div className="absolute inset-y-0 -left-1 -right-1 group-hover:bg-blue-200 transition-colors duration-200 opacity-0 group-hover:opacity-100 rounded-sm"></div>
            </div>
            <div
              ref={previewRef}
              className={`p-4 prose prose-slate border rounded-lg shadow-sm bg-white overflow-auto transition-all duration-300 ease-in-out`}
              style={{
                width: isFullscreen
                  ? `calc(100% - ${editorWidth} - 20px)`
                  : "auto",
                height: isFullscreen ? "100%" : editorHeight,
                flex: isFullscreen ? "none" : "1",
                transition: isResizing ? "none" : "width 0.3s ease-in-out",
                maxHeight: isFullscreen ? "100%" : editorHeight,
              }}
            >
              <div className="markdown-preview">
                <MarkdownReader content={previewContent} />
              </div>
            </div>
          </>
        )}
      </div>
    ),
    [
      isFullscreen,
      isResizing,
      editorHeight,
      showPreview,
      editorWidth,
      editorType,
      article.content,
      handleContentChange,
      handleResizeStart,
      previewContent,
    ]
  );

  return (
    <>
      <div className="lg:max-w-screen-xl">
        <div className="flex flex-col sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <p className="font-semibold text-lg">Edit Article</p>
        </div>

        <form onSubmit={handleUpdateArticle}>
          <Input
            label="Judul"
            type="text"
            name="title"
            placeholder="Masukkan Judul Artikel"
            required
            value={article.title}
            onChange={(e) => setArticle({ ...article, title: e.target.value })}
          />

          <div className="mb-4">
            <label htmlFor="content" className="block text-neutral2">
              Konten
            </label>
            <div className="flex flex-col mt-1">
              {/* Tab Menu - Always visible */}
              {TabMenu}

              {/* Editor Container */}
              <div
                id="editor-container"
                className={`relative ${
                  isFullscreen
                    ? "fixed inset-0 z-50 bg-white flex flex-col p-4"
                    : ""
                }`}
              >
                {/* Tab Menu inside fullscreen container */}
                {isFullscreen && TabMenu}

                {/* Editor Content */}
                <div className={isFullscreen ? "flex-1 overflow-hidden" : ""}>
                  {EditorContent}
                </div>
              </div>
            </div>
          </div>

          <div className="text-end">
            <Button text="Edit Artikel" type="submit" />
          </div>
        </form>
      </div>

      <ToastContainer />
    </>
  );
};

export default EditArticleKursusPage;
