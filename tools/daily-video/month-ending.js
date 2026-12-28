/* 월운세 끝인사 (사용자 확정, 2026-12-29). 화면·목소리·카드가 같이 씀.
   '내 얘기', '맞았다/아니었다', '어제 본 분' 같은 말은 쓰지 않기. 유튜브는 구독, 틱톡·스레드는 팔로우 */
const VERB = { youtube: "구독", tiktok: "팔로우", threads: "팔로우" };
exports.stamp = (born, animal) => `${String(born).slice(2)} ${animal}띠 복 받습니다`;
exports.ending = (born, animal, platform = "tiktok") => {
  if (!VERB[platform]) throw new Error("플랫폼은 youtube, tiktok, threads 중 하나예요: " + platform);
  return [
    ["이 기운 놓치지 않게 좋아요 누르고,", `댓글에 ‘${exports.stamp(born, animal)}’ 적어두세요.`],
    ["궁금한 가족 사주도 남기시면 순서대로 올려드릴게요."],
    [`${VERB[platform]}해 두시고 매일 복받으세요!`]
  ];
};
