namespace MetalGroup.Domain.Entities;

public class OkrKeyResultPartialTarget
{
    public Guid Id { get; set; }
    public Guid IdOkrKeyResult { get; set; }
    public int MonthNumber { get; set; }
    public decimal Value { get; set; }

    public OkrKeyResult? OkrKeyResult { get; set; }
}
