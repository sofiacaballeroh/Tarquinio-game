export const GameStates = {
  TITLE: 'TITLE',
  EXPLORATION: 'EXPLORATION',
  DIALOGUE: 'DIALOGUE',
  MINIGAME: 'MINIGAME',
  PAUSED: 'PAUSED',
  MODAL: 'MODAL'
};

export class StateManager {
  constructor(initialState = GameStates.TITLE) {
    this.currentState = initialState;
  }

  setState(newState) {
    this.currentState = newState;
  }

  is(state) {
    return this.currentState === state;
  }
}
