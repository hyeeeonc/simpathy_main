export const noticeLabels = {
  qna: '질문 게시판 공지',
  login: '로그인 화면 하단 안내',
  reviewVideo: '복습 영상 신청 공지',
} as const

export const socialLabels = {
  youtube: 'YouTube',
  instagram: 'Instagram',
} as const

export const defaultSiteContent = {
  notices: {
    qna: `질문 게시판 운영에 관한 공지

① 질문 게시판은 강의, 교재, 평가원 기출에 한해서만 질문 받습니다.
→ 읽기 자료, 사설 콘텐츠 등에 대해서는 답변하지 않습니다.
→ 강의와 교재를 정확하게 적시해 주셔야 정확한 답변을 받으실 수 있습니다.
② 현재 진행 중인 주교재 속 지문, 문제 중 아직 수업에서 다루지 않은 지문은 강의 후에 답변드립니다.
→ 수강 후에도 질문이 있을 경우에 질문해 주시기 바랍니다.
③ 예의를 지키지 않는 질문은 답변하지 않습니다.
④ 질문의 내용은 '정확'해야 합니다.
→ 추상적인 질문, 떼쓰는 식의 질문은 답변 드리지 않습니다.
→ 충분히 여러번 읽어 본 이후 질문을 해주시기 바랍니다.
⑤ 한 번 게시된 질문은 삭제할 수 없습니다.
→ 신중하게 질문해 주시기 바랍니다.
⑥ 추가 질문(재질문) 경우 '재질문' 버튼을 클릭해 주셔야 확인이 가능합니다.
→ 작성자는 '답변완료' 상태의 질문글에서 재질문 버튼을 클릭할 수 있습니다.
→ 답변 확인 후에도 의문 사항이 있는 경우, 댓글로 추가 질문을 입력한 후 해당 버튼을 클릭해 주시기 바랍니다.
→ 재질문 상태로 변경되지 않은 재질문은 확인이 불가능합니다.`,
    login: `회원 초기 설정
ID : 학원(한 칸 띄우고)이름
(ex. 목동시대 ○○○ / 분당대찬 ○○○ /
대치예섬금 ○○○ / 대치예섬토 ○○○)

PW : 생년월일 6자리
(ex. 080101)

*
비밀번호는 홈페이지 우상단
'MYPAGE' → '비밀번호 변경하기'에서 변경하실 수 있습니다.`,
    reviewVideo: `복습 영상 신청 공지

① 복습 영상 신청은 별도의 승인 절차 없이 글을 작성해 주시면 바로 적용됩니다.
② 결석 일자와 결석 사유는 '정확히' 적어 주시기 바랍니다.
③ 결석하는 수업 당일에 보강 신청 목록에서 처리 상태를 확인해 주세요.`,
  },
  social: {
    youtube: { enabled: true, url: 'https://www.youtube.com/@simpathy' },
    instagram: { enabled: true, url: 'https://www.instagram.com/sim_pathy/' },
  },
}

export type SiteContent = typeof defaultSiteContent
export const noticeKeys = Object.keys(noticeLabels) as (keyof SiteContent['notices'])[]
export const socialKeys = Object.keys(socialLabels) as (keyof SiteContent['social'])[]
export const noticeMaxLength = 5000
