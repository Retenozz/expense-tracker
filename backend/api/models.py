from django.db import models

class Transaction(models.Model):
    line_user_id = models.CharField(max_length=100, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, null=True)
    sender = models.CharField(max_length=255, blank=True, null=True)
    bank = models.CharField(max_length=100, blank=True, null=True)
    transaction_date = models.CharField(max_length=100, blank=True, null=True)
    currency = models.CharField(max_length=10, default='THB')
    type = models.CharField(max_length=50, default='expense')
    category = models.CharField(max_length=50, default='transfer')
    source = models.CharField(max_length=50, default='line_slip')
    raw_text = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'transactions'  # ใช้ table เดิมที่มีอยู่แล้ว

    def __str__(self):
        return f"{self.sender} - {self.amount} THB"