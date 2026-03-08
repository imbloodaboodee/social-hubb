package org.example.socialmediabe.service.impl;

import org.example.socialmediabe.dto.request.PostRequest;
import org.example.socialmediabe.dto.response.PostResponse;
import org.example.socialmediabe.entity.*;
import org.example.socialmediabe.entity.enumeration.MediaType;
import org.example.socialmediabe.entity.enumeration.Privacy;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.mapper.CommentMapper;
import org.example.socialmediabe.mapper.PostMapper;
import org.example.socialmediabe.mapper.UserMapper;
import org.example.socialmediabe.repository.*;
import org.example.socialmediabe.service.PostService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;

    private final ReactionRepository reactionRepository;

    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;

    private final MediaFileRepository mediaFileRepository;
    private final UserMapper userMapper;
    private final PostMapper postMapper;

    private final CommentMapper commentMapper;

    public PostServiceImpl(PostRepository postRepository, ReactionRepository reactionRepository, CommentRepository commentRepository, UserRepository userRepository, FriendshipRepository friendshipRepository, MediaFileRepository mediaFileRepository, UserMapper userMapper, PostMapper postMapper, CommentMapper commentMapper) {
        this.postRepository = postRepository;
        this.reactionRepository = reactionRepository;
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.friendshipRepository = friendshipRepository;
        this.mediaFileRepository = mediaFileRepository;
        this.userMapper = userMapper;
        this.postMapper = postMapper;
        this.commentMapper = commentMapper;
    }


    @Override
    @Transactional
    public PostResponse createPost(PostRequest postRequest) throws AppException {
        Post post = postMapper.mapToPost(postRequest);
        User user = userRepository.findById(postRequest.getUserId()).orElse(null);
        if (user == null) {
            throw new AppException(400, "User not found");
        }

        post.setUser(user);
        Post result = postRepository.save(post);
        if (postRequest.getMediaUrls() != null) {
            for (String url : postRequest.getMediaUrls()) {
                MediaFile mediaFile = new MediaFile();
                mediaFile.setFileUrl(url);
                mediaFile.setReferenceId(result.getId());
                mediaFile.setMediaType(MediaType.POST);
                mediaFile.setFileType("IMAGE");

                mediaFileRepository.save(mediaFile);
            }
        }
        PostResponse postResponse = postMapper.mapToPostResponse(result);
        postResponse.getMediaUrls().addAll(postRequest.getMediaUrls());
        return postResponse;
    }

    @Transactional
    @Override
    public void updatePost(Long postId, PostRequest postRequest) throws AppException {
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null) {
            throw new AppException(400, "Post not found");
        }

        post.setContent(postRequest.getContent());
        post.setPrivacy(postRequest.getPrivacy());
        postRepository.save(post);

        mediaFileRepository.deleteByReferenceIdAndMediaType(postId, MediaType.POST);

        if (postRequest.getMediaUrls() != null) {
            for (String url : postRequest.getMediaUrls()) {
                MediaFile mediaFile = new MediaFile();
                mediaFile.setFileUrl(url);
                mediaFile.setReferenceId(post.getId());
                mediaFile.setMediaType(MediaType.POST);
                mediaFile.setFileType("IMAGE");
                mediaFileRepository.save(mediaFile);
            }
        }
    }


    @Override
    @Transactional
    public void deletePost(Long postId) throws AppException {
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null) {
            throw new AppException(400, "Post not found");
        }

        // Bỏ liên kết của các bài share
        List<Post> sharedPosts = postRepository.findByOriginalPostId(postId);
        for (Post shared : sharedPosts) {
            shared.setOriginalPost(null);
        }
        postRepository.saveAll(sharedPosts); // update trước khi xóa bài gốc

        // Xóa tất cả các media files liên quan đến bài đăng
        mediaFileRepository.deleteByReferenceId(postId);

        // Xóa các comment liên quan đến bài đăng
        commentRepository.deleteByPostId(postId);

        // Xóa bài đăng
        postRepository.delete(post);
    }


    @Override
    public List<PostResponse> getPostsByUserId(Long userId) throws AppException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(404, "User not found"));

        List<Post> posts = postRepository.findAllPostsByUserId(userId);

        if (posts.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> postIds = posts.stream().map(Post::getId).toList();
        Map<Long, Integer> likeCounts = reactionRepository.getLikeCountsByPostIds(postIds);
        Map<Long, Boolean> likedByUserMap = reactionRepository.checkPostsLikedByUser(postIds, userId);

        List<Long> originalPostIds = posts.stream()
                .map(Post::getOriginalPost)
                .filter(Objects::nonNull)
                .map(Post::getId)
                .toList();

        Map<Long, Post> originalPosts = originalPostIds.isEmpty() ? new HashMap<>()
                : postRepository.findByIdIn(originalPostIds)
                .stream()
                .collect(Collectors.toMap(Post::getId, Function.identity()));

        List<PostResponse> postResponses = new ArrayList<>();

        for (Post post : posts) {
            PostResponse postResponse = postMapper.mapToPostResponse(post);
            postResponse.setAuthor(userMapper.mapToUserPublicResponse(post.getUser())); // ✅ FIXED
            postResponse.setMediaUrls(mediaFileRepository.findMediaUrlsByPostId(post.getId()));

            List<Comment> comments = commentRepository.findByPostId(post.getId());
            postResponse.setCommentResponses(comments.stream().map(commentMapper::mapToCommentResponse).toList());
            postResponse.setCommentCount(comments.size());

            postResponse.setLikeCount(likeCounts.getOrDefault(post.getId(), 0));
            postResponse.setShareCount(post.getShareCount());

            postResponse.setLikedByUser(likedByUserMap.getOrDefault(post.getId(), false));

            if (post.getOriginalPost() != null) {
                Post originalPost = originalPosts.get(post.getOriginalPost().getId());
                if (originalPost != null) {
                    postResponse.setOriginalPost(postMapper.mapToPostResponse(originalPost));
                }
            }

            postResponses.add(postResponse);
        }

        return postResponses;
    }


    @Override
    @Transactional
    public List<PostResponse> getAllPosts(Long userId) throws AppException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(404, "User not found"));

        List<Friendship> friendships = friendshipRepository.findFriendshipsByUserId(userId);
        List<Long> friendIds = friendships.stream().map(friendship -> friendship.getFriend().getId()).toList();
        List<Post> posts = postRepository.findPostsByUserIdsOrPrivacy(
                userId,
                friendIds,
                Privacy.PUBLIC);

        if (posts.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> postIds = posts.stream().map(Post::getId).toList();
        Map<Long, Integer> likeCounts = reactionRepository.getLikeCountsByPostIds(postIds);
        Map<Long, Boolean> likedByUserMap = reactionRepository.checkPostsLikedByUser(postIds, userId);

        List<Long> originalPostIds = posts.stream()
                .map(Post::getOriginalPost)
                .filter(Objects::nonNull)
                .map(Post::getId)
                .toList();

        Map<Long, Post> originalPosts = originalPostIds.isEmpty() ? new HashMap<>()
                : postRepository.findByIdIn(originalPostIds)
                .stream()
                .collect(Collectors.toMap(Post::getId, Function.identity()));

        List<PostResponse> postResponses = new ArrayList<>();

        for (Post post : posts) {
            PostResponse postResponse = postMapper.mapToPostResponse(post);
            postResponse.setAuthor(userMapper.mapToUserPublicResponse(post.getUser())); // ✅ FIXED
            postResponse.setMediaUrls(mediaFileRepository.findMediaUrlsByPostId(post.getId()));

            List<Comment> comments = commentRepository.findByPostId(post.getId());
            postResponse.setCommentResponses(comments.stream().map(commentMapper::mapToCommentResponse).toList());
            postResponse.setCommentCount(comments.size());

            postResponse.setLikeCount(likeCounts.getOrDefault(post.getId(), 0));
            postResponse.setShareCount(post.getShareCount());

            postResponse.setLikedByUser(likedByUserMap.getOrDefault(post.getId(), false));

            if (post.getOriginalPost() != null) {
                Post originalPost = originalPosts.get(post.getOriginalPost().getId());
                if (originalPost != null) {
                    postResponse.setOriginalPost(postMapper.mapToPostResponse(originalPost));
                }
            }

            postResponses.add(postResponse);
        }

        return postResponses;
    }


    @Override
    public PostResponse getPostById(Long postId) throws AppException {
        Post post = postRepository.findById(postId).orElse(null);
        if (post == null) {
            throw new AppException(404, "Post not found");
        }

        PostResponse postResponse = postMapper.mapToPostResponse(post);
        User user = post.getUser();
        postResponse.setAuthor(userMapper.mapToUserPublicResponse(user));
        postResponse.setMediaUrls(mediaFileRepository.findMediaUrlsByPostId(post.getId()));

        List<Comment> comments = commentRepository.findByPostId(post.getId());
        postResponse.setCommentResponses(comments.stream().map(commentMapper::mapToCommentResponse).toList());
        postResponse.setCommentCount(comments.size());

        // Lấy số lượt like và check user đã like chưa
        int likeCount = reactionRepository.getLikeCountsByPostIds(List.of(postId)).getOrDefault(postId, 0);
        postResponse.setLikeCount(likeCount);
        if (likeCount > 0)
            postResponse.setLikedByUser(reactionRepository.checkPostsLikedByUser(List.of(postId), user.getId()).get(postId));
        return postResponse;
    }

    @Override
    @Transactional
    public PostResponse sharePost(PostRequest postRequest) throws AppException {
        // 1. Tìm user chia sẻ
        User user = userRepository.findById(postRequest.getUserId())
                .orElseThrow(() -> new AppException(404, "User not found"));

        // 2. Tìm bài viết gốc
        Post originalPost = postRepository.findById(postRequest.getOriginalPostId())
                .orElseThrow(() -> new AppException(404, "Original post not found"));

        // 3. Tăng shareCount của bài gốc
        originalPost.incrementShareCount();
        postRepository.save(originalPost);

        // 4. Tạo bài post mới tham chiếu tới bài gốc
        Post sharedPost = new Post();
        sharedPost.setUser(user);
        sharedPost.setContent(postRequest.getContent());
        sharedPost.setOriginalPost(originalPost);
        sharedPost.setPrivacy(postRequest.getPrivacy());

        Post savedSharedPost = postRepository.save(sharedPost);

// 4.5. Lưu media nếu có
        if (postRequest.getMediaUrls() != null && !postRequest.getMediaUrls().isEmpty()) {
            for (String url : postRequest.getMediaUrls()) {
                MediaFile mediaFile = new MediaFile();
                mediaFile.setFileUrl(url);
                mediaFile.setReferenceId(savedSharedPost.getId());
                mediaFile.setMediaType(MediaType.POST);
                mediaFile.setFileType("IMAGE");
                mediaFileRepository.save(mediaFile);
            }
        }

// 5. Trả về response
        PostResponse response = postMapper.mapToPostResponse(savedSharedPost);
        response.setAuthor(userMapper.mapToUserPublicResponse(user));
        response.setMediaUrls(postRequest.getMediaUrls() != null ? postRequest.getMediaUrls() : new ArrayList<>());

        PostResponse originalPostResponse = postMapper.mapToPostResponse(originalPost);
        originalPostResponse.setMediaUrls(mediaFileRepository.findMediaUrlsByPostId(originalPost.getId()));
        response.setOriginalPost(originalPostResponse);

        response.setShareCount(originalPost.getShareCount());
        response.setCommentResponses(new ArrayList<>());
        response.setCommentCount(0);
        response.setLikeCount(0);
        response.setLikedByUser(false);


        return response;
    }
}
