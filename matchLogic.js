export function createMatchState({ maxHp, timePerQuestion, questions }) {
    return {
        maxHp,
        timePerQuestion,
        questions,
        leftHp: maxHp,
        rightHp: maxHp,
        timeLeft: timePerQuestion,
        roundLocked: false,
        leftAnswer: null,
        rightAnswer: null,
        leftAnsweredAt: null,
        rightAnsweredAt: null,
        currentQuestion: null,
        feedbackParts: [],
        winner: null
    };
}

export function startRound(state, randomPicker = Math.random) {
    state.roundLocked = false;
    state.timeLeft = state.timePerQuestion;
    state.leftAnswer = null;
    state.rightAnswer = null;
    state.leftAnsweredAt = null;
    state.rightAnsweredAt = null;
    state.feedbackParts = [];
    state.currentQuestion = pickRandomQuestion(state.questions, randomPicker);
    return state;
}

export function submitAnswer(state, side, answerIndex, answeredAt = Date.now()) {
    if (state.roundLocked) {
        return false;
    }

    if (side === 'left' && state.leftAnswer === null) {
        state.leftAnswer = answerIndex;
        state.leftAnsweredAt = answeredAt;
        return true;
    }

    if (side === 'right' && state.rightAnswer === null) {
        state.rightAnswer = answerIndex;
        state.rightAnsweredAt = answeredAt;
        return true;
    }

    return false;
}

export function tick(state) {
    if (state.roundLocked) {
        return { resolved: false, gameOver: isGameOver(state) };
    }

    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
        return resolveRound(state);
    }

    return { resolved: false, gameOver: false };
}

export function shouldResolveRound(state) {
    return state.leftAnswer !== null && state.rightAnswer !== null;
}

export function resolveRound(state) {
    if (state.roundLocked || !state.currentQuestion) {
        return { resolved: false, gameOver: isGameOver(state) };
    }

    state.roundLocked = true;
    state.feedbackParts = [];

    const leftCorrect = state.leftAnswer === state.currentQuestion.a;
    const rightCorrect = state.rightAnswer === state.currentQuestion.a;
    let leftTookDamage = false;
    let rightTookDamage = false;

    if (leftCorrect && rightCorrect) {
        if (state.leftAnsweredAt !== null && state.rightAnsweredAt !== null) {
            if (state.leftAnsweredAt < state.rightAnsweredAt) {
                state.rightHp = Math.max(0, state.rightHp - 1);
                rightTookDamage = true;
                state.feedbackParts.push('Joueur bleu plus rapide');
            } else if (state.rightAnsweredAt < state.leftAnsweredAt) {
                state.leftHp = Math.max(0, state.leftHp - 1);
                leftTookDamage = true;
                state.feedbackParts.push('Joueur rouge plus rapide');
            } else {
                state.leftHp = Math.max(0, state.leftHp - 1);
                state.rightHp = Math.max(0, state.rightHp - 1);
                leftTookDamage = true;
                rightTookDamage = true;
                state.feedbackParts.push('Egalite parfaite');
            }
        }
    } else {
        if (state.leftAnswer !== null && leftCorrect) {
            state.rightHp = Math.max(0, state.rightHp - 1);
            rightTookDamage = true;
        }

        if (state.rightAnswer !== null && rightCorrect) {
            state.leftHp = Math.max(0, state.leftHp - 1);
            leftTookDamage = true;
        }
    }

    if (state.leftHp <= 0 || state.rightHp <= 0) {
        state.winner = getWinnerLabel(state);
    }

    return {
        resolved: true,
        gameOver: isGameOver(state),
        leftTookDamage,
        rightTookDamage,
        feedbackText: getFeedbackText(state)
    };
}

export function isGameOver(state) {
    return state.leftHp <= 0 || state.rightHp <= 0;
}

export function getFeedbackText(state) {
    return state.feedbackParts.join(' | ');
}

export function getPlayerStateText(state) {
    const leftState = state.leftAnswer === null ? 'en attente' : 'valide';
    const rightState = state.rightAnswer === null ? 'en attente' : 'valide';
    return `J1: ${leftState}  |  J2: ${rightState}`;
}

export function getWinnerLabel(state) {
    if (state.leftHp > state.rightHp) {
        return 'Joueur bleu';
    }

    if (state.rightHp > state.leftHp) {
        return 'Joueur rouge';
    }

    return 'Match nul';
}

function pickRandomQuestion(questions, randomPicker) {
    if (!Array.isArray(questions) || questions.length === 0) {
        return null;
    }

    const index = Math.floor(randomPicker() * questions.length);
    return questions[index];
}
