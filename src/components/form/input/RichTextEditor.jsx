import { useState, useRef } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Autoformat,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  Code,
  BlockQuote,
  Heading,
  Image,
  ImageCaption,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  ImageResize,
  Link,
  List,
  Paragraph,
  Alignment,
  Font,
  Table,
  TableToolbar,
  TableProperties,
  TableCellProperties,
  SourceEditing,
  GeneralHtmlSupport,
  MediaEmbed,
  RemoveFormat,
  SpecialCharacters,
  SpecialCharactersEssentials,
  FindAndReplace,
  ImageInsert,
  AutoImage,
  Indent,
  IndentBlock
} from 'ckeditor5';

import 'ckeditor5/ckeditor5.css';

class MyUploadAdapter {
  constructor(loader) {
    this.loader = loader;
  }

  upload() {
    return this.loader.file.then(
      (file) =>
        new Promise((resolve, reject) => {
          const formData = new FormData();
          formData.append("upload", file);

          const token = localStorage.getItem("restaurant-auth-storage")
            ? JSON.parse(localStorage.getItem("restaurant-auth-storage")).state?.token
            : "";

          // Note: Using REACT_APP_API_URL might need to be VITE_API_URL or imported from config
          // Assuming existing logic was mostly correct but check env var naming
          const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

          fetch(`${API_URL}/admin/ckeditor/upload-ck-image`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.uploaded && data.url) {
                resolve({ default: data.url });
              } else {
                reject("Upload failed");
              }
            })
            .catch(() => reject("Upload error"));
        })
    );
  }

  abort() { }
}

const RichTextEditor = ({
  value = "",
  onChange,
  onBlur,
  placeholder = "Type the content here!",
  error = false,
  hint = "",
  className = "",
  fieldName,
  setFieldValue,
}) => {
  const config = {
    licenseKey: 'GPL', // Required for Open Source usage in v43+
    plugins: [
      Essentials,
      Autoformat,
      Bold,
      Italic,
      Underline,
      Strikethrough,
      Subscript,
      Superscript,
      Code,
      BlockQuote,
      Heading,
      Image,
      ImageCaption,
      ImageStyle,
      ImageToolbar,
      ImageUpload,
      ImageResize,
      ImageInsert,
      AutoImage,
      Link,
      List,
      Paragraph,
      Alignment,
      Font,
      Table,
      TableToolbar,
      TableProperties,
      TableCellProperties,
      SourceEditing,
      GeneralHtmlSupport,
      MediaEmbed,
      RemoveFormat,
      SpecialCharacters,
      SpecialCharactersEssentials,
      FindAndReplace,
      Indent,
      IndentBlock
    ],
    toolbar: {
      items: [
        "sourceEditing",
        "|",
        "heading",
        "|",
        "bold", "italic", "underline", "strikethrough", "subscript", "superscript", "removeFormat",
        "|",
        "bulletedList", "numberedList",
        "|",
        "outdent", "indent",
        "|",
        "alignment",
        "|",
        "fontSize", "fontFamily", "fontColor", "fontBackgroundColor",
        "|",
        "link", "insertImage", "mediaEmbed", "blockQuote", "insertTable", "specialCharacters",
        "|",
        "findAndReplace",
        "|",
        "undo", "redo"
      ],
      shouldNotGroupWhenFull: true
    },
    heading: {
      options: [
        { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
        { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
        { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
        { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
        { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
        { model: 'formatted', view: 'pre', title: 'Formatted', class: 'ck-heading_formatted' }
      ]
    },
    image: {
      toolbar: [
        'imageTextAlternative',
        'toggleImageCaption',
        'imageStyle:inline',
        'imageStyle:block',
        'imageStyle:side',
        'imageStyle:alignLeft',
        'imageStyle:alignRight',
        'imageStyle:alignCenter'
      ],
      insert: {
        integrations: ['upload', 'url']
      }
    },
    table: {
      contentToolbar: [
        'tableColumn',
        'tableRow',
        'mergeTableCells',
        'tableCellProperties',
        'tableProperties'
      ]
    },
    htmlSupport: {
      allow: [
        {
          name: /.*/,
          attributes: true,
          classes: true,
          styles: true
        }
      ]
    },
    fontFamily: {
      options: [
        'default',
        'Arial, Helvetica, sans-serif',
        'Courier New, Courier, monospace',
        'Georgia, serif',
        'Lucida Sans Unicode, Lucida Grande, sans-serif',
        'Tahoma, Geneva, sans-serif',
        'Times New Roman, Times, serif',
        'Trebuchet MS, Helvetica, sans-serif',
        'Verdana, Geneva, sans-serif'
      ],
      supportAllValues: true
    },
    fontSize: {
      options: [10, 12, 14, 'default', 18, 20, 22, 24, 28, 30, 36, 48, 72, 96],
      supportAllValues: true
    },
    extraPlugins: [
      function (editor) {
        editor.plugins.get("FileRepository").createUploadAdapter = (loader) => {
          return new MyUploadAdapter(loader);
        };
      },
    ],
    placeholder: placeholder,
  };

  return (
    <div className={`rounded-xl border ${error ? "border-red-500" : "border-gray-300 dark:border-gray-700"} bg-white dark:bg-gray-900 ${className}`}>
      <style>{`
        /* Editor height */
        .ck-editor__editable,
        .ck-source-editing-area textarea {
          min-height: 300px !important;
          max-height: 600px !important;
        }
        
        /* CKEditor Content Styles - Make headings and elements visually distinct */
        .ck-content h1 {
          font-size: 2.25em;
          font-weight: bold;
          margin: 0.67em 0;
          line-height: 1.2;
        }
        
        .ck-content h2 {
          font-size: 1.875em;
          font-weight: bold;
          margin: 0.75em 0;
          line-height: 1.3;
        }
        
        .ck-content h3 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.83em 0;
          line-height: 1.4;
        }
        
        .ck-content h4 {
          font-size: 1.25em;
          font-weight: bold;
          margin: 1em 0;
          line-height: 1.4;
        }
        
        .ck-content h5 {
          font-size: 1.125em;
          font-weight: bold;
          margin: 1.17em 0;
        }
        
        .ck-content h6 {
          font-size: 1em;
          font-weight: bold;
          margin: 1.33em 0;
        }
        
        .ck-content p {
          margin: 0.5em 0;
          line-height: 1.6;
        }
        
        .ck-content ul,
        .ck-content ol {
          margin: 0.5em 0;
          padding-left: 2em;
        }
        
        .ck-content li {
          margin: 0.25em 0;
        }
        
        .ck-content blockquote {
          border-left: 4px solid #ccc;
          margin: 1em 0;
          padding: 0.5em 1em;
          font-style: italic;
          background: #f9f9f9;
        }
        
        .ck-content pre {
          background: #f5f5f5;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 1em;
          overflow-x: auto;
          font-family: 'Courier New', Courier, monospace;
        }
        
        .ck-content code {
          background: #f5f5f5;
          padding: 0.2em 0.4em;
          border-radius: 3px;
          font-family: 'Courier New', Courier, monospace;
        }
        
        .ck-content a {
          color: #0066cc;
          text-decoration: underline;
        }
        
        .ck-content table {
          border-collapse: collapse;
          width: 100%;
          margin: 1em 0;
        }
        
        .ck-content table td,
        .ck-content table th {
          border: 1px solid #ddd;
          padding: 0.5em;
        }
        
        .ck-content table th {
          background: #f5f5f5;
          font-weight: bold;
        }
        
        /* Dark mode content styles */
        .dark .ck-content {
          color: #e5e7eb;
        }
        
        .dark .ck-content blockquote {
          border-left-color: #4b5563;
          background: #1f2937;
        }
        
        .dark .ck-content pre,
        .dark .ck-content code {
          background: #1f2937;
          border-color: #374151;
        }
        
        .dark .ck-content a {
          color: #60a5fa;
        }
        
        .dark .ck-content table td,
        .dark .ck-content table th {
          border-color: #374151;
        }
        
        .dark .ck-content table th {
          background: #1f2937;
        }
        
        /* Dark mode variables */
        :root {
          --ck-color-base-text: #333;
        }
        
        .dark {
          --ck-color-base-text: #e5e7eb;
          --ck-color-base-background: #1f2937;
          --ck-color-base-border: #374151;
          --ck-color-toolbar-background: #111827;
          --ck-color-toolbar-border: #374151;
        }
      `}</style>
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={value}
        onChange={(event, editor) => {
          const data = editor.getData();
          if (onChange) onChange(data);
          if (setFieldValue) setFieldValue(fieldName, data);
        }}
        onBlur={(event, editor) => {
          if (onBlur) onBlur();
        }}
      />

      {hint && (
        <p className={`mt-2 px-5 pb-3 text-sm ${error ? "text-red-500" : "text-gray-500 dark:text-gray-400"}`}>
          {hint}
        </p>
      )}
    </div>
  );
};

export default RichTextEditor;