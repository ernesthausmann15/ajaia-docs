// Response shapes of the API, as the browser sees them (dates are ISO strings).

export type User = { id: string; name: string; email: string };

export type DocSummary = {
  id: string;
  title: string;
  updatedAt: string;
  owner: { id: string; name: string };
  sharedCount: number;
};

export type DocumentDetail = {
  id: string;
  title: string;
  content: { type: "doc"; content?: unknown[] };
  createdAt: string;
  updatedAt: string;
  owner: User;
};

export type Access = "owner" | "editor";

export type Share = { userId: string; name: string; email: string; role: "EDITOR" | "VIEWER" };

export type AttachmentMeta = {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  uploadedBy: { id: string; name: string };
};
