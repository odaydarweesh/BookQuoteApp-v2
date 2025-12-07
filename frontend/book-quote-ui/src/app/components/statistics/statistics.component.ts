import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatisticsService, Statistics, AuthorCount, MonthlyCount } from '../../services/statistics.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-statistics',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './statistics.component.html',
    styleUrls: ['./statistics.component.css']
})
export class StatisticsComponent implements OnInit {
    statistics: Statistics | null = null;
    isLoading = false;

    constructor(
        private statisticsService: StatisticsService,
        private toastr: ToastrService
    ) { }

    ngOnInit(): void {
        this.loadStatistics();
    }

    loadStatistics(): void {
        this.isLoading = true;
        this.statisticsService.getStatistics().subscribe({
            next: (data) => {
                this.statistics = data;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading statistics:', error);
                this.toastr.error('Failed to load statistics. Please try again.', 'Error');
                this.isLoading = false;
            }
        });
    }

    getMonthName(month: number): string {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[month - 1] || '';
    }

    getMaxCount(items: MonthlyCount[]): number {
        if (!items || items.length === 0) return 1;
        return Math.max(...items.map(i => i.count), 1);
    }

    getBarHeight(count: number, maxCount: number): number {
        return (count / maxCount) * 100;
    }

    getAuthorBarWidth(count: number): number {
        if (!this.statistics?.topAuthors?.length) return 0;
        const max = Math.max(...this.statistics.topAuthors.map(a => a.count), 1);
        return (count / max) * 100;
    }
}
