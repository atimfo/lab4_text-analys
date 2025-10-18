const analyzeBtn = document.getElementById('analyzeBtn');
const textInput = document.getElementById('textInput');
const resultsDiv = document.getElementById('results');
const sentimentDiv = document.getElementById('sentiment');
const errorDiv = document.getElementById('error');
let chart = null;

const API_KEY = 'cMPZmFCXlVf2fInQRYWR3w==WRL7OmGigq23OV9g';

analyzeBtn.addEventListener('click', analyzeText);

async function analyzeText() {
    const text = textInput.value.trim();
    
    if (!text) {
        showError('Введите текст для анализа');
        return;
    }

    hideError();
    resultsDiv.classList.remove('show');

    try {
        const response = await fetch(`https://api.api-ninjas.com/v1/sentiment?text=${encodeURIComponent(text)}`, {
            method: 'GET',
            headers: {
                'X-Api-Key': API_KEY
            }
        });

        if (!response.ok) {
            throw new Error('Ошибка API');
        }

        const data = await response.json();
        displayResults(data);
    } catch (error) {
        showError('Не удалось выполнить анализ');
    }
}

function displayResults(data) {
    const sentiment = data.sentiment;
    const score = data.score;

    let sentimentText = '';
    let sentimentColor = '';

    if (sentiment === 'POSITIVE') {
        sentimentText = 'Позитивный';
        sentimentColor = '#4caf50';
    } else if (sentiment === 'WEAK_POSITIVE') {
        sentimentText = 'Слабо позитивный';
        sentimentColor = '#8bc34a';
    } else if (sentiment === 'NEGATIVE') {
        sentimentText = 'Негативный';
        sentimentColor = '#f44336';
    } else if (sentiment === 'WEAK_NEGATIVE') {
        sentimentText = 'Слабо негативный';
        sentimentColor = '#ff9800';
    } else {
        sentimentText = 'Нейтральный';
        sentimentColor = '#9e9e9e';
    }

    sentimentDiv.innerHTML = `<strong>Тональность:</strong> ${sentimentText}<br><strong>Оценка:</strong> ${score.toFixed(2)}`;
    sentimentDiv.style.color = sentimentColor;

    createChart(sentiment, score);
    resultsDiv.classList.add('show');
}

function createChart(sentiment, score) {
    const ctx = document.getElementById('sentimentChart').getContext('2d');

    if (chart) {
        chart.destroy();
    }

    const normalizedScore = ((score + 1) / 2) * 100;
    const positiveValue = score > 0 ? normalizedScore : 0;
    const negativeValue = score < 0 ? (100 - normalizedScore) : 0;
    const neutralValue = score === 0 ? 100 : 0;

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Позитивный', 'Негативный', 'Нейтральный'],
            datasets: [{
                label: 'Значение %',
                data: [
                    positiveValue.toFixed(1),
                    negativeValue.toFixed(1),
                    neutralValue.toFixed(1)
                ],
                backgroundColor: [
                    '#4caf50',
                    '#f44336',
                    '#9e9e9e'
                ],
                borderColor: [
                    '#4caf50',
                    '#f44336',
                    '#9e9e9e'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        color: '#e0e0e0'
                    },
                    grid: {
                        color: '#404040'
                    }
                },
                x: {
                    ticks: {
                        color: '#e0e0e0'
                    },
                    grid: {
                        color: '#404040'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}

function hideError() {
    errorDiv.classList.remove('show');
}
