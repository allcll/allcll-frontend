/**
 * 어드민 API 는 GET 이 아닌 요청을 같은 IP 에서 1초에 한 번만 받고, 넘으면 429 를 돌려줍니다.
 * 서버가 초 단위로 비교하므로 앞 요청의 응답을 받은 뒤 1초 넘게 띄워야 안전합니다.
 */
const WRITE_INTERVAL_MS = 1100;

const waitWriteInterval = () => new Promise<void>(resolve => setTimeout(resolve, WRITE_INTERVAL_MS));

let nextWriteSlot = Promise.resolve();

const writeInTurn = (write: () => Promise<void>) => {
  const result = nextWriteSlot.then(write);
  nextWriteSlot = result.catch(() => {}).then(waitWriteInterval);

  return result;
};

/** 여러 곳에서 동시에 불러도 쓰기 요청을 한 건씩 차례로 보냅니다. 중간에 실패하면 남은 요청은 보내지 않습니다. */
export async function runSequentialWrites<T>(items: T[], write: (item: T) => Promise<void>) {
  for (const item of items) {
    await writeInTurn(() => write(item)); // NOSONAR
  }
}
