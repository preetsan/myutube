import { AdminForm } from "@/components/admin/admin-form";
import {
  CategoryChecks,
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/admin/fields";
import {
  createChannel,
  createComment,
  createSubscription,
  createUser,
  createVideo,
  createVideoCategory,
  updateChannel,
  updateComment,
  updateSubscription,
  updateUser,
  updateVideo,
  updateVideoCategory,
} from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/catalog";
import { toDatetimeLocalValue } from "@/lib/format";
import type { channels, comments, users, videos } from "@/lib/schema";

type Option = { value: string; label: string };

export function UserForm({
  user,
}: {
  user?: typeof users.$inferSelect;
}) {
  return (
    <AdminForm action={user ? updateUser : createUser} submitLabel={user ? "Save user" : "Create user"}>
      {user ? <input type="hidden" name="id" value={user.id} /> : (
        <TextField name="id" label="Id" hint="Leave blank to generate from handle" />
      )}
      <TextField name="name" label="Name" defaultValue={user?.name} required />
      <TextField name="email" label="Email" type="email" defaultValue={user?.email} required />
      <TextField name="handle" label="Handle" defaultValue={user?.handle} required hint="e.g. @riley" />
      <TextField name="avatar" label="Avatar URL" defaultValue={user?.avatar} required />
      <CheckboxField name="admin" label="Admin" defaultChecked={user?.admin} />
    </AdminForm>
  );
}

export function ChannelForm({
  channel,
  owners,
}: {
  channel?: typeof channels.$inferSelect;
  owners: Option[];
}) {
  return (
    <AdminForm
      action={channel ? updateChannel : createChannel}
      submitLabel={channel ? "Save channel" : "Create channel"}
    >
      {channel ? (
        <input type="hidden" name="id" value={channel.id} />
      ) : (
        <TextField name="id" label="Id" hint="Leave blank to generate from handle" />
      )}
      <SelectField
        name="ownerId"
        label="Owner"
        required
        defaultValue={channel?.ownerId}
        options={owners}
      />
      <TextField name="name" label="Name" defaultValue={channel?.name} required />
      <TextField name="handle" label="Handle" defaultValue={channel?.handle} required />
      <TextField name="avatar" label="Avatar URL" defaultValue={channel?.avatar} required />
      <TextField name="banner" label="Banner URL" defaultValue={channel?.banner} required />
      <TextField name="tagline" label="Tagline" defaultValue={channel?.tagline} required />
      <TextField
        name="subscriberCount"
        label="Subscriber count"
        type="number"
        defaultValue={channel?.subscriberCount ?? 0}
        required
      />
      <TextField
        name="videoCount"
        label="Video count"
        type="number"
        defaultValue={channel?.videoCount ?? 0}
        required
      />
      <TextField
        name="lastUploadDays"
        label="Days since last upload"
        type="number"
        defaultValue={channel?.lastUploadDays ?? 0}
        required
      />
      <div className="flex gap-6">
        <CheckboxField name="verified" label="Verified" defaultChecked={channel?.verified} />
        <CheckboxField name="live" label="Live" defaultChecked={channel?.live} />
      </div>
    </AdminForm>
  );
}

export function VideoForm({
  video,
  channels: channelOptions,
}: {
  video?: Omit<
    typeof videos.$inferSelect,
    "thumbnailEmbedding" | "titleEmbedding" | "descriptionEmbedding"
  > & { categories?: string[] };
  channels: Option[];
}) {
  return (
    <AdminForm
      action={video ? updateVideo : createVideo}
      submitLabel={video ? "Save video" : "Create video"}
    >
      {video ? (
        <input type="hidden" name="id" value={video.id} />
      ) : (
        <TextField name="id" label="Id" hint="Leave blank to generate from title" />
      )}
      <SelectField
        name="channelId"
        label="Channel"
        required
        defaultValue={video?.channelId}
        options={channelOptions}
      />
      <TextField name="title" label="Title" defaultValue={video?.title} required />
      <TextField
        name="viewCount"
        label="Views"
        type="number"
        defaultValue={video?.viewCount ?? 0}
        required
      />
      <TextField
        name="uploadedAt"
        label="Uploaded"
        type="datetime-local"
        defaultValue={video ? toDatetimeLocalValue(video.uploadedAt) : ""}
        hint="Leave blank to use now"
      />
      <TextField name="duration" label="Duration" defaultValue={video?.duration} required />
      <TextField name="thumbnail" label="Thumbnail URL" defaultValue={video?.thumbnail} required />
      <TextField
        name="thumbnailAlt"
        label="Thumbnail alt"
        defaultValue={video?.thumbnailAlt}
        required
      />
      <TextAreaField
        name="description"
        label="Description"
        defaultValue={video?.description}
        rows={3}
      />
      <TextAreaField
        name="script"
        label="Script"
        defaultValue={video?.script}
        rows={5}
      />
      <TextField
        name="sourceUrl"
        label="Video URL"
        defaultValue={video?.sourceUrl}
      />
      <TextField name="overlay" label="Overlay" defaultValue={video?.overlay} />
      <CheckboxField name="live" label="Live" defaultChecked={video?.live} />
      <CheckboxField name="isShort" label="Short" defaultChecked={video?.isShort} />
      <CategoryChecks selected={video?.categories} />
    </AdminForm>
  );
}

export function VideoCategoryForm({
  record,
  videos: videoOptions,
}: {
  record?: { videoId: string; category: string };
  videos: Option[];
}) {
  const categories = CATEGORIES.filter((item) => item !== "All").map((item) => ({
    value: item,
    label: item,
  }));
  return (
    <AdminForm
      action={record ? updateVideoCategory : createVideoCategory}
      submitLabel={record ? "Save category" : "Add category"}
    >
      {record ? (
        <>
          <input type="hidden" name="originalVideoId" value={record.videoId} />
          <input type="hidden" name="originalCategory" value={record.category} />
        </>
      ) : null}
      <SelectField
        name="videoId"
        label="Video"
        required
        defaultValue={record?.videoId}
        options={videoOptions}
      />
      <SelectField
        name="category"
        label="Category"
        required
        defaultValue={record?.category}
        options={categories}
      />
    </AdminForm>
  );
}

export function SubscriptionForm({
  record,
  users: userOptions,
  channels: channelOptions,
}: {
  record?: { userId: string; channelId: string };
  users: Option[];
  channels: Option[];
}) {
  return (
    <AdminForm
      action={record ? updateSubscription : createSubscription}
      submitLabel={record ? "Save subscription" : "Add subscription"}
    >
      {record ? (
        <>
          <input type="hidden" name="originalUserId" value={record.userId} />
          <input type="hidden" name="originalChannelId" value={record.channelId} />
        </>
      ) : null}
      <SelectField
        name="userId"
        label="User"
        required
        defaultValue={record?.userId}
        options={userOptions}
      />
      <SelectField
        name="channelId"
        label="Channel"
        required
        defaultValue={record?.channelId}
        options={channelOptions}
      />
    </AdminForm>
  );
}

export function CommentForm({
  comment,
  videos: videoOptions,
  authors,
}: {
  comment?: typeof comments.$inferSelect;
  videos: Option[];
  authors: Option[];
}) {
  return (
    <AdminForm
      action={comment ? updateComment : createComment}
      submitLabel={comment ? "Save comment" : "Add comment"}
    >
      {comment ? <input type="hidden" name="id" value={String(comment.id)} /> : null}
      <SelectField
        name="videoId"
        label="Video"
        required
        defaultValue={comment?.videoId}
        options={videoOptions}
      />
      <SelectField
        name="authorId"
        label="Author"
        required
        defaultValue={comment?.authorId}
        options={authors}
      />
      <TextAreaField name="body" label="Comment" defaultValue={comment?.body} required />
      <TextField
        name="postedAgo"
        label="Posted"
        defaultValue={comment?.postedAgo ?? "just now"}
        required
      />
    </AdminForm>
  );
}
