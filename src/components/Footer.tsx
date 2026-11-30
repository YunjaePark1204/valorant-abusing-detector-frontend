interface FooterProps {
  onOpenLegal: (type: 'terms' | 'privacy') => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  const supportUrl = import.meta.env.VITE_SUPPORT_URL as string | undefined;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-links">
          <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('terms')}>
            이용약관 (Terms of Service)
          </button>
          <span className="footer-sep">·</span>
          <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('privacy')}>
            개인정보처리방침 (Privacy Policy)
          </button>
          {supportUrl && (
            <>
              <span className="footer-sep">·</span>
              <a
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-btn"
              >
                서비스 운영 후원하기
              </a>
            </>
          )}
        </div>
        <p className="footer-compliance">
          본 서비스는 경기 종료 후 전적 복기 및 자기 분석 도구이며, 인게임 실시간 스카우팅이나 불공정 이점을 제공하지 않습니다.
        </p>
        <p className="footer-disclaimer">
          ValTracker isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
        </p>
        <p className="footer-disclaimer-ko">
          ValTracker는 Riot Games가 보증하지 않으며, Riot Games의 공식 제작·운영과 무관한 서드파티 전적 분석 서비스입니다.
        </p>
      </div>
    </footer>
  );
}
