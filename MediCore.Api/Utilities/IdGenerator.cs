namespace MediCore.Api.Utilities;
public static class IdGenerator
{
    public static string New() => Guid.NewGuid().ToString("N")[..4];
}
