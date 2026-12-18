window.renderDashboardCharts = function (analytics) {
  if (!window.Chart || !analytics) return;

  var gradeCtx = document.getElementById('gradeChart');
  if (gradeCtx) {
    new window.Chart(gradeCtx, {
      type: 'doughnut',
      data: {
        labels: analytics.grade_distribution.map(function (g) { return 'Grade ' + g.grade; }),
        datasets: [{
          data: analytics.grade_distribution.map(function (g) { return g.count; }),
          backgroundColor: ['#172554', '#4338CA', '#6366F1', '#64748B', '#D97706', '#DC2626'],
          borderWidth: 1
        }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  var subjectCtx = document.getElementById('subjectChart');
  if (subjectCtx) {
    new window.Chart(subjectCtx, {
      type: 'bar',
      data: {
        labels: analytics.subject_averages.map(function (s) { return s.subject; }),
        datasets: [{
          label: 'Average Marks',
          data: analytics.subject_averages.map(function (s) { return s.average; }),
          backgroundColor: '#6366F1',
          borderRadius: 4
        }]
      },
      options: { responsive: true, scales: { y: { beginAtZero: true, max: 100 } } }
    });
  }

  var passFailCtx = document.getElementById('passFailChart');
  if (passFailCtx) {
    new window.Chart(passFailCtx, {
      type: 'doughnut',
      data: {
        labels: ['Passed', 'Failed'],
        datasets: [{
          data: [analytics.passed_count, analytics.failed_count],
          backgroundColor: ['#16A34A', '#DC2626'],
          borderWidth: 1
        }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }
};
