// src/hooks/useComments.ts
import { useState, useEffect, useCallback } from 'react';
import type { FilmComment } from '../types/Film';

const LOCAL_STORAGE_KEY = 'filmComments';

export const useComments = (filmImdbID: string) => {
  const [comments, setComments] = useState<FilmComment[]>([]);

  // Yorumları localStorage'dan yükle
  useEffect(() => {
    try {
      const storedComments = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedComments) {
        const allComments: FilmComment[] = JSON.parse(storedComments);
        // Sadece bu filme ait yorumları filtrele
        setComments(allComments.filter(comment => comment.filmImdbID === filmImdbID));
      }
    } catch (error) {
      console.error("Yorumlar localStorage'dan yüklenirken hata:", error);
      setComments([]); // Hata durumunda boş liste döndür
    }
  }, [filmImdbID]); // filmImdbID değiştiğinde yorumları yeniden yükle

  // Yorumları localStorage'a kaydet (tüm yorumları günceller)
  const saveAllComments = useCallback((allComments: FilmComment[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(allComments));
    } catch (error) {
      console.error("Yorumlar localStorage'a kaydedilirken hata:", error);
    }
  }, []);

  // Yorum ekleme fonksiyonu
  const addComment = useCallback((author: string, commentText: string, rating: number) => {
    const newComment: FilmComment = {
      id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Benzersiz ID
      filmImdbID: filmImdbID,
      author: author.trim(),
      commentText: commentText.trim(),
      rating: rating,
      date: new Date().toISOString(),
    };

    setComments(prevComments => {
      const updatedComments = [...prevComments, newComment];
      // localStorage'daki tüm yorumları güncelle
      const storedComments = localStorage.getItem(LOCAL_STORAGE_KEY);
      const allExistingComments: FilmComment[] = storedComments ? JSON.parse(storedComments) : [];
      const commentsForOtherFilms = allExistingComments.filter(c => c.filmImdbID !== filmImdbID);
      saveAllComments([...commentsForOtherFilms, ...updatedComments]);
      return updatedComments;
    });
  }, [filmImdbID, saveAllComments]);

  // Yorum silme fonksiyonu
  const deleteComment = useCallback((commentId: string) => {
    setComments(prevComments => {
      const updatedComments = prevComments.filter(comment => comment.id !== commentId);
      // localStorage'daki tüm yorumları güncelle
      const storedComments = localStorage.getItem(LOCAL_STORAGE_KEY);
      const allExistingComments: FilmComment[] = storedComments ? JSON.parse(storedComments) : [];
      const commentsForOtherFilms = allExistingComments.filter(c => c.filmImdbID !== filmImdbID);
      saveAllComments([...commentsForOtherFilms, ...updatedComments]);
      return updatedComments;
    });
  }, [filmImdbID, saveAllComments]);

  return { comments, addComment, deleteComment };
};