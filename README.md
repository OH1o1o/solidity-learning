# Sample Hardhat Project

블록체인 프로그래밍 3주차 실습에서 만든 TypeScript 기반 Hardhat 프로젝트입니다.
`Lock`은 배포할 때 받은 금액을 정해진 시각까지 보관합니다. 잠금이 풀린 뒤에는
계약을 배포한 계정만 잔액을 인출할 수 있습니다.

## 실행 방법

Node.js 20.19.4 환경에서 저장소 최상위 폴더를 열고 실행합니다.
Hardhat 2.22.19, Hardhat Toolbox 5.0.0, ethers 6.13.5, Solidity 0.8.28을 사용합니다.

```sh
npm ci
npx hardhat test
```

`test/Lock.ts`에서 잠금 해제 시각과 소유자, 예치 금액, 잘못된 시각으로 배포했을 때의 오류를 확인합니다.
이어 조기 인출과 타인 인출을 차단하는지, 만기 후 인출과 이벤트, 잔액 변동이
정상인지 검사합니다. 총 9개 테스트가 있습니다.

## 로컬 배포

```sh
npx hardhat ignition deploy ./ignition/modules/Lock.ts --network hardhat
```

기본 배포 설정은 1 gwei를 2030년 1월 1일 00시(UTC)까지 잠급니다.
이 명령은 실행이 끝나면 초기화되는 로컬 네트워크를 사용합니다.
