import { useEffect } from 'react';

interface LegalModalProps {
  type: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [type, onClose]);

  if (!type) return null;

  return (
    <div
      className="legal-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="legal-modal-sheet animate-rise" onClick={(e) => e.stopPropagation()}>
        <div className="legal-grab-handle" aria-hidden="true" />
        <div className="legal-modal-header">
          <h3>
            {type === 'terms'
              ? '이용약관 (Terms of Service)'
              : '개인정보처리방침 (Privacy Policy)'}
          </h3>
          <button
            type="button"
            className="legal-close-btn"
            onClick={onClose}
          >
            닫기
          </button>
        </div>
        <div className="legal-modal-body">
          {type === 'terms' ? (
            <>
              <p>
                <strong>1. 서비스 목적:</strong> ValTracker는 발로란트(VALORANT) 플레이어가 경기 종료 후 본인의 매치 히스토리, 반복 조우 패턴, 요원/맵 통계를 복기할 수 있도록 돕는 사후 분석 도구입니다.
              </p>
              <p>
                <strong>2. 공정 게임 플레이 준수:</strong> 본 서비스는 실시간 매치 중 상대방 전적 스카우팅, 인게임 오버레이, 자동화 등 Riot Games 이용약관에 위배되는 어떠한 기능도 제공하지 않습니다.
              </p>
              <p>
                <strong>3. 면책 및 상표권:</strong> ValTracker isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
              </p>
              <p>
                <strong>4. 이용 제한:</strong> 과도한 자동화 요청(Rate Limit 초과)이나 타인에 대한 괴롭힘/사칭 목적의 악용은 제한될 수 있으며, 통계 지표는 참고용으로만 제공됩니다.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>1. 수집 및 처리 항목:</strong> 사용자가 조회를 요청한 Riot ID(닉네임·태그), PUUID, 공개된 경기 종료 후 매치 통계 데이터 및 서비스 안정성을 위한 최소한의 접속 IP(레이트 리밋 처리용, 메모리 내 1분 후 자동 파기)만 처리합니다.
              </p>
              <p>
                <strong>2. 데이터 보관 및 제3자 제공:</strong> 매치 조회 성능 향상을 위한 캐시 외에 개인의 비밀번호나 민감 정보를 수집·판매하지 않습니다. 최근 검색 기록은 사용자 브라우저의 localStorage에만 저장됩니다.
              </p>
              <p>
                <strong>3. Riot Sign-On(RSO) 및 데이터 삭제 요청(Opt-Out):</strong> 공식 Riot Production Key 및 RSO 연동이 완료되면 명시적 로그인 동의(Opt-in) 기반으로 작동하며, 본인 데이터 삭제 또는 비노출 요청 시 즉시 캐시에서 삭제합니다.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
