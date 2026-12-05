# Upload images

Provide an `onImageUpload` callback and enable `toolbar` to add an image picker. Your application stores the file and returns a URL that the browser can load.

1. Provide a `POST /api/images` endpoint in your app. Accept multipart form data with a `file` field and return a JSON object containing the image `url`.
2. Render the editor with your upload callback.

   ```tsx
   "use client";

   import { useState } from "react";
   import { InlineMarkdownEditor } from "react-inline-markdown-editor";

   export default function ImageNotes() {
     const [markdown, setMarkdown] = useState("");
     const [uploadError, setUploadError] = useState("");

     async function uploadImage(file: File): Promise<string> {
       setUploadError("");
       const formData = new FormData();
       formData.append("file", file);

       try {
         const response = await fetch("/api/images", {
           method: "POST",
           body: formData,
         });
         if (!response.ok) throw new Error("Image upload failed");

         const { url } = await response.json();
         if (typeof url !== "string" || !url) {
           throw new Error("Image upload returned no URL");
         }
         return url;
       } catch (error) {
         setUploadError("Could not upload the image. Try again.");
         throw error;
       }
     }

     return (
       <>
         <InlineMarkdownEditor
           value={markdown}
           onChange={setMarkdown}
           height="320px"
           toolbar
           onImageUpload={uploadImage}
         />
         {uploadError && <p role="alert">{uploadError}</p>}
       </>
     );
   }
   ```

3. Choose **Upload image** and select a file. After the upload succeeds, the editor inserts an image reference such as `![photo.png](/uploads/photo.png)`. Move the cursor off its line to see the image.

If the callback rejects, the editor logs the error and inserts no Markdown. The example displays a message so the reader can retry.
