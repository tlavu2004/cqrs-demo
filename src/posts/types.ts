export type PostId = number | string;

export interface PostRow {
  id: number;
  user_id: number;
  caption: string;
  image_url: string;
  likes: number;
  created_at: Date;
}

export type PostEvent =
  | { type: 'PostCreated'; post: PostRow }
  | { type: 'PostLiked'; postId: PostId }
  | { type: 'PostDeleted'; postId: PostId };

export interface CreatePostBody {
  user_id: PostId;
  caption: string;
  image_url: string;
}
