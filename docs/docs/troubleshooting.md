# Troubleshooting

## The editor has little or no visible height

Try `height="320px"`. The default is `100%`, so a percentage needs a parent with a defined height. The toolbar sits above the editing area and adds to the total height. See [Customize the editor](./customize.md) for layout examples.

## My note disappears after a refresh

React state lasts for the lifetime of the mounted component. Save the string from `onChange` to storage, then load it into `value` when the page opens. The [draft example](./drafts.md) implements both steps.

## My placeholder never appears

Check that `value` is an empty string. A space or newline counts as document content. Pass the placeholder when the editor first mounts because the editor configures it during initialization.

## I can see the image button, but no image appears

If no Markdown was inserted, check the upload request and your callback’s error message. The callback must resolve to a URL string. If the reference was inserted, move the cursor to another line and open the image URL directly to check that the browser can load it. If the button itself is missing, supply both `toolbar` and `onImageUpload`. See [Upload images](./upload-images.md).

## Next.js reports a client component error

Put `"use client";` at the top of the component that owns the state and passes the change handler. A server page can render that component and pass it an initial Markdown string. Keep the event handler inside the client component. See the [installation example](./installation.md).

## A Markdown marker is still visible

Click away from the heading or image line. For inline formatting or a link, move the selection outside the formatted span. Some markers, including code fences and quote prefixes, stay visible by design. See [Markdown and live preview](./editing.md).
