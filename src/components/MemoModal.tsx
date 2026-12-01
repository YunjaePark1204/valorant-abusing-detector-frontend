import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { MemoTag, PlayerMemo } from '../types';
import { BookmarkIcon, SearchIcon, TrashIcon, XIcon } from './Icons';

const MEMO_TAGS: MemoTag[] = ['주의', '관심', '듀오', '메모'];

interface MemoEditorModalProps {
  target: { puuid: string; name: string } | null;
  existingMemo?: PlayerMemo;
  onSave: (puuid: string, latestName: string, tag: MemoTag, note: string) => void;
  onDelete: (puuid: string) => void;
  onClose: () => void;
}

export function MemoEditorModal({
  target,
  existingMemo,
  onSave,
  onDelete,
  onClose,
}: MemoEditorModalProps) {
  const [tag, setTag] = useState<MemoTag>('주의');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (!target) return;
    setTag(existingMemo?.tag ?? '주의');
    setNote(existingMemo?.note ?? '');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [target, existingMemo, onClose]);

  if (!target) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(target.puuid, target.name, tag, note);
    onClose();
  };

  return (
    <div
      className="legal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="개인 메모 편집"
      onClick={onClose}
    >
      <div className="legal-modal-sheet animate-rise" onClick={(e) => e.stopPropagation()}>
        <div className="legal-grab-handle" aria-hidden="true" />
        <div className="legal-modal-header">
          <div className="memo-modal-title">
            <BookmarkIcon size={17} />
            <h3>{target.name}</h3>
          </div>
          <button type="button" className="legal-close-btn" onClick={onClose}>
            닫기
          </button>
        </div>

        <form className="memo-form" onSubmit={handleSubmit}>
          <p className="memo-privacy-note">
            이 메모는 현재 브라우저(localStorage)에만 저장되며 다른 사람에게 공개되지 않습니다.
          </p>

          <div className="memo-tag-row" role="group" aria-label="메모 태그 선택">
            {MEMO_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                className={`memo-tag-choice tag-${t} ${tag === t ? 'active' : ''}`}
                onClick={() => setTag(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            className="memo-textarea"
            rows={3}
            maxLength={200}
            placeholder="나만 보는 메모를 입력하세요 (최대 200자)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="memo-form-footer">
            <span className="memo-char-count num">{note.length}/200</span>
            <div className="memo-form-actions">
              {existingMemo && (
                <button
                  type="button"
                  className="btn-ghost-sm memo-del-action"
                  onClick={() => {
                    onDelete(target.puuid);
                    onClose();
                  }}
                >
                  <TrashIcon size={14} />
                  <span>삭제</span>
                </button>
              )}
              <button type="submit" className="memo-save-btn">
                저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface MemosDrawerModalProps {
  isOpen: boolean;
  memos: PlayerMemo[];
  onClose: () => void;
  onEdit: (puuid: string, name: string) => void;
  onDelete: (puuid: string) => void;
  onClearAll: () => void;
  onSearchPlayer: (name: string, tag: string) => void;
}

export function MemosDrawerModal({
  isOpen,
  memos,
  onClose,
  onEdit,
  onDelete,
  onClearAll,
  onSearchPlayer,
}: MemosDrawerModalProps) {
  const [query, setQuery] = useState<string>('');
  const [tagFilter, setTagFilter] = useState<MemoTag | '전체'>('전체');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return memos.filter((m) => {
      if (tagFilter !== '전체' && m.tag !== tagFilter) return false;
      if (
        q &&
        !m.latestName.toLowerCase().includes(q) &&
        !m.note.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [memos, query, tagFilter]);

  if (!isOpen) return null;

  const handleJump = (riotId: string) => {
    const idx = riotId.lastIndexOf('#');
    if (idx > 0 && idx < riotId.length - 1) {
      onClose();
      onSearchPlayer(riotId.slice(0, idx), riotId.slice(idx + 1));
    }
  };

  return (
    <div
      className="legal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="내 관심 유저 메모 목록"
      onClick={onClose}
    >
      <div className="legal-modal-sheet memos-sheet animate-rise" onClick={(e) => e.stopPropagation()}>
        <div className="legal-grab-handle" aria-hidden="true" />
        <div className="legal-modal-header">
          <div className="memo-modal-title">
            <BookmarkIcon size={17} />
            <h3>내 관심 유저 메모 ({memos.length})</h3>
          </div>
          <div className="memo-header-right">
            {memos.length > 0 && (
              <button type="button" className="recent-clear-btn" onClick={onClearAll}>
                <TrashIcon size={13} />
                <span>전체 삭제</span>
              </button>
            )}
            <button type="button" className="legal-close-btn" onClick={onClose}>
              닫기
            </button>
          </div>
        </div>

        <p className="memo-privacy-note">
          PUUID 기준으로 로컬에 저장되어 상대가 닉네임을 바꿔도 스코어보드에서 내 메모를 바로 확인할 수 있습니다.
        </p>

        <div className="memos-filter-bar">
          <div className="memo-tag-row">
            {(['전체', ...MEMO_TAGS] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`toggle-pill sm ${tagFilter === t ? 'active' : ''}`}
                onClick={() => setTagFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="player-search-wrap">
            <SearchIcon size={15} className="player-search-icon" />
            <input
              type="text"
              className="player-search-input"
              placeholder="닉네임 또는 메모 내용 검색..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="memos-list-scroll">
          {filtered.length === 0 ? (
            <div className="empty-card">
              <p className="empty-text">
                {memos.length === 0
                  ? '저장된 개인 메모가 없습니다. 전적 스코어보드나 프로필에서 메모를 추가해 보세요.'
                  : '검색 조건에 맞는 메모가 없습니다.'}
              </p>
            </div>
          ) : (
            filtered.map((m) => (
              <div key={m.puuid} className="memo-list-item">
                <div className="memo-list-top">
                  <div className="memo-list-name-row">
                    <span className={`memo-badge tag-${m.tag}`}>{m.tag}</span>
                    <button
                      type="button"
                      className="memo-jump-btn"
                      onClick={() => handleJump(m.latestName)}
                      title="전적 검색"
                    >
                      {m.latestName}
                    </button>
                  </div>
                  <div className="memo-item-actions">
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => onEdit(m.puuid, m.latestName)}
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      className="recent-del-btn"
                      aria-label={`${m.latestName} 메모 삭제`}
                      onClick={() => onDelete(m.puuid)}
                    >
                      <XIcon size={14} />
                    </button>
                  </div>
                </div>
                {m.note && <p className="memo-item-body">{m.note}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
